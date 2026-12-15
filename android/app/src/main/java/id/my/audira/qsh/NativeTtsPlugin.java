package id.my.audira.qsh;

import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;
import java.util.UUID;

@CapacitorPlugin(name = "NativeTts")
public class NativeTtsPlugin extends Plugin {

    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean ttsFailed = false;
    private PluginCall pendingSpeakCall;
    private PluginCall activeSpeakCall;
    private String activeUtteranceId;
    private final Object lock = new Object();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @Override
    public void load() {
        super.load();
        initEngine();
    }

    private void initEngine() {
        synchronized (lock) {
            if (tts != null) return;
            ttsFailed = false;
            ttsReady = false;
            tts = new TextToSpeech(
                getContext().getApplicationContext(),
                status -> {
                    PluginCall queuedCall = null;
                    synchronized (lock) {
                        if (status == TextToSpeech.SUCCESS) {
                            ttsReady = true;
                            ttsFailed = false;
                            if (tts != null) {
                                tts.setOnUtteranceProgressListener(
                                    new UtteranceProgressListener() {
                                        @Override
                                        public void onStart(String utteranceId) {
                                            // Wait until completion to resolve
                                        }

                                        @Override
                                        public void onDone(String utteranceId) {
                                            finishActiveCall(utteranceId, false, null);
                                        }

                                        @Override
                                        public void onError(String utteranceId) {
                                            finishActiveCall(utteranceId, true, "Pemutaran TTS gagal.");
                                        }

                                        @Override
                                        public void onStop(String utteranceId, boolean interrupted) {
                                            finishActiveCall(utteranceId, false, null, true);
                                        }
                                    }
                                );
                            }
                            queuedCall = pendingSpeakCall;
                            pendingSpeakCall = null;
                        } else {
                            ttsReady = false;
                            ttsFailed = true;
                            queuedCall = pendingSpeakCall;
                            pendingSpeakCall = null;
                        }
                    }

                    if (queuedCall != null) {
                        final PluginCall callToRun = queuedCall;
                        mainHandler.post(() -> {
                            synchronized (lock) {
                                if (!ttsReady || ttsFailed) {
                                    callToRun.reject("Engine TTS perangkat tidak tersedia.");
                                    return;
                                }
                            }
                            performSpeak(callToRun);
                        });
                    }
                }
            );
        }
    }

    private void finishActiveCall(String utteranceId, boolean failed, String errorMsg) {
        finishActiveCall(utteranceId, failed, errorMsg, false);
    }

    private void finishActiveCall(
        String utteranceId,
        boolean failed,
        String errorMsg,
        boolean cancelled
    ) {
        PluginCall callToFinish = null;
        synchronized (lock) {
            if (
                activeSpeakCall != null &&
                utteranceId != null &&
                utteranceId.equals(activeUtteranceId)
            ) {
                callToFinish = activeSpeakCall;
                activeSpeakCall = null;
                activeUtteranceId = null;
            }
        }
        if (callToFinish != null) {
            if (failed) {
                callToFinish.reject(errorMsg != null ? errorMsg : "TTS error");
            } else {
                JSObject res = new JSObject();
                res.put("cancelled", cancelled);
                callToFinish.resolve(res);
            }
        }
    }

    private void performSpeak(PluginCall call) {
        String text = call.getString("text", "");
        if (text == null || text.trim().isEmpty()) {
            JSObject empty = new JSObject();
            empty.put("cancelled", false);
            call.resolve(empty);
            return;
        }
        String lang = call.getString("lang", "ar-SA");
        float rate = call.getFloat("rate", 1.0f);
        float safeRate = Math.max(0.5f, Math.min(2.0f, rate));

        PluginCall previousActive = null;
        String utteranceId = "audira-tts-" + UUID.randomUUID();
        synchronized (lock) {
            if (tts == null || !ttsReady) {
                call.reject("Engine TTS belum siap.");
                return;
            }
            previousActive = activeSpeakCall;
            activeSpeakCall = call;
            activeUtteranceId = utteranceId;
        }

        if (previousActive != null) {
            JSObject prevRes = new JSObject();
            prevRes.put("cancelled", true);
            previousActive.resolve(prevRes);
        }

        try {
            if (!selectBestLocale(lang)) {
                finishActiveCall(
                    utteranceId,
                    true,
                    "Paket suara Bahasa Arab belum terpasang di perangkat Android. Aktifkan bahasa Arab pada Setelan > Text-to-Speech."
                );
                return;
            }
            tts.setSpeechRate(safeRate);
            int queueResult = tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, utteranceId);
            if (queueResult == TextToSpeech.ERROR) {
                finishActiveCall(utteranceId, true, "Gagal memutar suara TTS.");
            }
        } catch (Exception ex) {
            finishActiveCall(utteranceId, true, ex.getMessage());
        }
    }

    private boolean selectBestLocale(String requestedLang) {
        if (tts == null) return false;
        String normalized = requestedLang != null ? requestedLang.trim() : "ar-SA";
        boolean isArabicRequest = normalized.toLowerCase(Locale.ROOT).startsWith("ar");
        Locale[] candidates = isArabicRequest
            ? new Locale[] {
                Locale.forLanguageTag(normalized),
                Locale.forLanguageTag("ar-SA"),
                Locale.forLanguageTag("ar"),
            }
            : new Locale[] {
                Locale.forLanguageTag(normalized),
                Locale.forLanguageTag("id-ID"),
                Locale.getDefault(),
            };
        for (Locale loc : candidates) {
            if (loc == null) continue;
            int avail = tts.isLanguageAvailable(loc);
            if (avail >= TextToSpeech.LANG_AVAILABLE) {
                tts.setLanguage(loc);
                return true;
            }
        }
        return false;
    }

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject res = new JSObject();
        synchronized (lock) {
            res.put("available", ttsReady && !ttsFailed);
        }
        call.resolve(res);
    }

    @PluginMethod
    public void speak(PluginCall call) {
        synchronized (lock) {
            if (tts == null) {
                initEngine();
            }
            if (!ttsReady) {
                if (ttsFailed) {
                    call.reject("Engine TTS perangkat tidak tersedia.");
                    return;
                }
                if (pendingSpeakCall != null) {
                    JSObject cancelled = new JSObject();
                    cancelled.put("cancelled", true);
                    pendingSpeakCall.resolve(cancelled);
                }
                pendingSpeakCall = call;
                mainHandler.postDelayed(
                    () -> {
                        PluginCall timedOut = null;
                        synchronized (lock) {
                            if (pendingSpeakCall == call && !ttsReady) {
                                pendingSpeakCall = null;
                                timedOut = call;
                            }
                        }
                        if (timedOut != null) {
                            timedOut.reject("Inisialisasi TTS habis waktu.");
                        }
                    },
                    4000
                );
                return;
            }
        }
        performSpeak(call);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        PluginCall prevPending = null;
        PluginCall prevActive = null;
        synchronized (lock) {
            prevPending = pendingSpeakCall;
            pendingSpeakCall = null;
            prevActive = activeSpeakCall;
            activeSpeakCall = null;
            activeUtteranceId = null;
            if (tts != null) {
                try {
                    tts.stop();
                } catch (Exception ignored) {}
            }
        }
        if (prevPending != null) {
            JSObject r = new JSObject();
            r.put("cancelled", true);
            prevPending.resolve(r);
        }
        if (prevActive != null) {
            JSObject r = new JSObject();
            r.put("cancelled", true);
            prevActive.resolve(r);
        }
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        synchronized (lock) {
            pendingSpeakCall = null;
            activeSpeakCall = null;
            activeUtteranceId = null;
            if (tts != null) {
                try {
                    tts.stop();
                    tts.shutdown();
                } catch (Exception ignored) {}
                tts = null;
            }
            ttsReady = false;
        }
        super.handleOnDestroy();
    }
}
