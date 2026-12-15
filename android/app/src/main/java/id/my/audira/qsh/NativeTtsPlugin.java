package id.my.audira.qsh;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@CapacitorPlugin(name = "NativeTts")
public class NativeTtsPlugin extends Plugin {

    private static final String TAG = "NativeTts";
    private static final String TEMP_PREFIX = "audira_tts_";
    private static final String TEMP_SUFFIX = ".wav";
    private static final long MIN_WAV_BYTES = 44L;

    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean ttsFailed = false;
    private PluginCall pendingSpeakCall;

    private PluginCall activeSpeakCall;
    private String activeUtteranceId;
    private String activeText;
    private String activeLang;
    private float activeRate = 1.0f;
    private File activeTempFile;
    private boolean activeRetried = false;
    private boolean activeUsedDirectSpeak = false;

    private MediaPlayer activePlayer;
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;
    private final AudioAttributes speechAudioAttributes = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build();

    private final Object lock = new Object();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @Override
    public void load() {
        super.load();
        Context ctx = getContext();
        if (ctx != null) {
            audioManager = (AudioManager) ctx
                .getApplicationContext()
                .getSystemService(Context.AUDIO_SERVICE);
        }
        initEngine();
    }

    private void cleanupStaleTempFiles() {
        Context ctx = getContext();
        if (ctx == null) return;
        File cacheDir = ctx.getCacheDir();
        if (cacheDir == null || !cacheDir.isDirectory()) return;
        File[] files = cacheDir.listFiles();
        if (files == null) return;
        for (File file : files) {
            String name = file.getName();
            if (name.startsWith(TEMP_PREFIX) && name.endsWith(TEMP_SUFFIX)) {
                //noinspection ResultOfMethodCallIgnored
                file.delete();
            }
        }
    }

    private void safeDeleteFile(File file) {
        if (file != null && file.exists()) {
            //noinspection ResultOfMethodCallIgnored
            file.delete();
        }
    }

    private void requestAudioFocus() {
        if (audioManager == null) return;
        try {
            if (focusRequest == null) {
                focusRequest = new AudioFocusRequest.Builder(
                    AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK
                )
                    .setAudioAttributes(speechAudioAttributes)
                    .setAcceptsDelayedFocusGain(false)
                    .build();
            }
            audioManager.requestAudioFocus(focusRequest);
        } catch (Exception ignored) {
            // Ignore audio focus failures on restricted OEM builds
        }
    }

    private void abandonAudioFocus() {
        if (audioManager == null || focusRequest == null) return;
        try {
            audioManager.abandonAudioFocusRequest(focusRequest);
        } catch (Exception ignored) {
            // Ignore audio focus release errors
        }
    }

    private void releasePlayer(MediaPlayer player) {
        if (player == null) return;
        try {
            if (player.isPlaying()) {
                player.stop();
            }
        } catch (Exception ignored) {
            // Ignore stop state exception
        }
        try {
            player.reset();
        } catch (Exception ignored) {
            // Ignore reset state exception
        }
        try {
            player.release();
        } catch (Exception ignored) {
            // Ignore release exception
        }
    }

    private void initEngine() {
        cleanupStaleTempFiles();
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
                                tts.setAudioAttributes(speechAudioAttributes);
                                tts.setOnUtteranceProgressListener(
                                    new UtteranceProgressListener() {
                                        @Override
                                        public void onStart(String utteranceId) {
                                            // Playback/synthesis started
                                        }

                                        @Override
                                        public void onDone(String utteranceId) {
                                            handleUtteranceDone(utteranceId);
                                        }

                                        @Override
                                        public void onError(String utteranceId, int errorCode) {
                                            handleUtteranceError(utteranceId, errorCode);
                                        }

                                        @Override
                                        @Deprecated
                                        public void onError(String utteranceId) {
                                            handleUtteranceError(utteranceId, TextToSpeech.ERROR);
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
                            boolean unavailable;
                            synchronized (lock) {
                                unavailable = !ttsReady || ttsFailed;
                            }
                            if (unavailable) {
                                callToRun.reject("Engine TTS perangkat tidak tersedia.");
                                return;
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
        File tempFileToDelete = null;
        MediaPlayer playerToRelease = null;
        synchronized (lock) {
            if (
                activeSpeakCall != null &&
                utteranceId != null &&
                utteranceId.equals(activeUtteranceId)
            ) {
                callToFinish = activeSpeakCall;
                activeSpeakCall = null;
                activeUtteranceId = null;
                activeText = null;
                activeLang = null;
                tempFileToDelete = activeTempFile;
                activeTempFile = null;
                playerToRelease = activePlayer;
                activePlayer = null;
            }
        }
        releasePlayer(playerToRelease);
        abandonAudioFocus();
        safeDeleteFile(tempFileToDelete);
        if (callToFinish != null) {
            if (failed) {
                callToFinish.reject(errorMsg != null ? errorMsg : "Pemutaran TTS gagal.");
            } else {
                JSObject res = new JSObject();
                res.put("cancelled", cancelled);
                callToFinish.resolve(res);
            }
        }
    }

    private void handleUtteranceDone(final String utteranceId) {
        PluginCall callSnapshot;
        File outFileSnapshot;
        boolean usedDirectSpeak;
        boolean alreadyRetried;
        String textSnapshot;
        String langSnapshot;
        float rateSnapshot;

        synchronized (lock) {
            if (
                activeSpeakCall == null ||
                utteranceId == null ||
                !utteranceId.equals(activeUtteranceId)
            ) {
                return;
            }
            callSnapshot = activeSpeakCall;
            outFileSnapshot = activeTempFile;
            usedDirectSpeak = activeUsedDirectSpeak;
            alreadyRetried = activeRetried;
            textSnapshot = activeText;
            langSnapshot = activeLang;
            rateSnapshot = activeRate;
        }

        if (usedDirectSpeak) {
            finishActiveCall(utteranceId, false, null, false);
            return;
        }

        if (outFileSnapshot == null || !outFileSnapshot.exists() || outFileSnapshot.length() <= MIN_WAV_BYTES) {
            safeDeleteFile(outFileSnapshot);
            if (!alreadyRetried) {
                synchronized (lock) {
                    if (activeSpeakCall != callSnapshot || !utteranceId.equals(activeUtteranceId)) {
                        return;
                    }
                    activeRetried = true;
                    activeTempFile = null;
                }
                final PluginCall targetCall = callSnapshot;
                mainHandler.post(() ->
                    executeUtteranceForCall(
                        targetCall,
                        textSnapshot,
                        langSnapshot,
                        rateSnapshot,
                        true,
                        true,
                        true
                    )
                );
                return;
            }
            finishActiveCall(utteranceId, true, "File audio pelafalan TTS kosong.");
            return;
        }

        playSynthesizedFile(utteranceId, callSnapshot, outFileSnapshot);
    }

    private void handleUtteranceError(final String utteranceId, final int errorCode) {
        PluginCall callSnapshot;
        File tempFileSnapshot;
        boolean alreadyRetried;
        String textSnapshot;
        String langSnapshot;
        float rateSnapshot;
        boolean wasDirectSpeak;

        synchronized (lock) {
            if (
                activeSpeakCall == null ||
                utteranceId == null ||
                !utteranceId.equals(activeUtteranceId)
            ) {
                return;
            }
            callSnapshot = activeSpeakCall;
            tempFileSnapshot = activeTempFile;
            alreadyRetried = activeRetried;
            textSnapshot = activeText;
            langSnapshot = activeLang;
            rateSnapshot = activeRate;
            wasDirectSpeak = activeUsedDirectSpeak;

            if (!alreadyRetried) {
                activeRetried = true;
                activeTempFile = null;
            }
        }

        safeDeleteFile(tempFileSnapshot);

        if (!alreadyRetried) {
            final boolean isNetworkError =
                errorCode == TextToSpeech.ERROR_NETWORK ||
                errorCode == TextToSpeech.ERROR_NETWORK_TIMEOUT;
            final boolean fallbackDirectSpeak = wasDirectSpeak || !isNetworkError;
            Log.w(
                TAG,
                "TTS error code " +
                errorCode +
                " for utterance " +
                utteranceId +
                ", retrying offline (directSpeak=" +
                fallbackDirectSpeak +
                ")"
            );
            final PluginCall targetCall = callSnapshot;
            mainHandler.post(() ->
                executeUtteranceForCall(
                    targetCall,
                    textSnapshot,
                    langSnapshot,
                    rateSnapshot,
                    true,
                    true,
                    fallbackDirectSpeak
                )
            );
            return;
        }

        finishActiveCall(
            utteranceId,
            true,
            "Pemutaran TTS gagal (kode " + errorCode + ")."
        );
    }

    private void playSynthesizedFile(
        final String utteranceId,
        final PluginCall callSnapshot,
        final File wavFile
    ) {
        MediaPlayer player = new MediaPlayer();
        try {
            player.setAudioAttributes(speechAudioAttributes);
            player.setDataSource(wavFile.getAbsolutePath());
            player.prepare();
        } catch (Exception ex) {
            Log.e(TAG, "MediaPlayer prepare failed: " + ex.getMessage(), ex);
            releasePlayer(player);
            finishActiveCall(utteranceId, true, "Gagal menyiapkan audio pelafalan.");
            return;
        }

        boolean shouldStart = false;
        synchronized (lock) {
            if (
                activeSpeakCall == callSnapshot &&
                utteranceId.equals(activeUtteranceId)
            ) {
                activePlayer = player;
                shouldStart = true;
            }
        }

        if (!shouldStart) {
            releasePlayer(player);
            safeDeleteFile(wavFile);
            return;
        }

        player.setOnCompletionListener(mp ->
            finishActiveCall(utteranceId, false, null, false)
        );
        player.setOnErrorListener((mp, what, extra) -> {
            Log.e(TAG, "MediaPlayer error what=" + what + " extra=" + extra);
            finishActiveCall(
                utteranceId,
                true,
                "Pemutaran audio pelafalan gagal."
            );
            return true;
        });

        try {
            requestAudioFocus();
            player.start();
        } catch (Exception ex) {
            Log.e(TAG, "MediaPlayer start failed: " + ex.getMessage(), ex);
            finishActiveCall(utteranceId, true, "Gagal memutar audio pelafalan.");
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

        executeUtteranceForCall(call, text, lang, safeRate, false, false, false);
    }

    private void executeUtteranceForCall(
        PluginCall call,
        String text,
        String lang,
        float safeRate,
        boolean offlineOnly,
        boolean isRetry,
        boolean directSpeak
    ) {
        PluginCall previousActive = null;
        File previousTempFile = null;
        MediaPlayer previousPlayer = null;
        String utteranceId = "audira-tts-" + UUID.randomUUID();
        File tempWavFile = null;

        if (!directSpeak) {
            Context ctx = getContext();
            if (ctx != null && ctx.getCacheDir() != null) {
                tempWavFile = new File(
                    ctx.getCacheDir(),
                    TEMP_PREFIX + utteranceId + TEMP_SUFFIX
                );
            } else {
                directSpeak = true;
            }
        }

        synchronized (lock) {
            if (isRetry && activeSpeakCall != call) {
                return;
            }
            if (tts == null || !ttsReady) {
                if (activeSpeakCall == call) {
                    activeSpeakCall = null;
                    activeUtteranceId = null;
                }
                call.reject("Engine TTS belum siap.");
                return;
            }
            if (!isRetry) {
                previousActive = activeSpeakCall;
            }
            previousTempFile = activeTempFile;
            previousPlayer = activePlayer;

            activeSpeakCall = call;
            activeUtteranceId = utteranceId;
            activeText = text;
            activeLang = lang;
            activeRate = safeRate;
            activeTempFile = tempWavFile;
            activeRetried = isRetry;
            activeUsedDirectSpeak = directSpeak;
            activePlayer = null;
        }

        releasePlayer(previousPlayer);
        safeDeleteFile(previousTempFile);
        if (previousActive != null) {
            JSObject prevRes = new JSObject();
            prevRes.put("cancelled", true);
            previousActive.resolve(prevRes);
        }

        try {
            if (!selectBestVoice(lang, offlineOnly)) {
                finishActiveCall(
                    utteranceId,
                    true,
                    "Paket suara Bahasa Arab belum terpasang di perangkat Android. Aktifkan bahasa Arab pada Setelan > Text-to-Speech."
                );
                return;
            }

            tts.setAudioAttributes(speechAudioAttributes);
            tts.setSpeechRate(safeRate);

            int result;
            if (!directSpeak && tempWavFile != null) {
                result = tts.synthesizeToFile(text, null, tempWavFile, utteranceId);
            } else {
                requestAudioFocus();
                result = tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, utteranceId);
            }

            if (result == TextToSpeech.ERROR) {
                if (!directSpeak && !isRetry) {
                    synchronized (lock) {
                        if (activeSpeakCall == call && utteranceId.equals(activeUtteranceId)) {
                            activeRetried = true;
                        }
                    }
                    executeUtteranceForCall(
                        call,
                        text,
                        lang,
                        safeRate,
                        true,
                        true,
                        true
                    );
                    return;
                }
                finishActiveCall(utteranceId, true, "Gagal memutar suara TTS.");
            }
        } catch (Exception ex) {
            finishActiveCall(utteranceId, true, ex.getMessage());
        }
    }

    private boolean selectBestVoice(String requestedLang, boolean offlineOnly) {
        if (tts == null) return false;
        String normalized = requestedLang != null ? requestedLang.trim() : "ar-SA";
        boolean isArabicRequest = normalized.toLowerCase(Locale.ROOT).startsWith("ar");

        try {
            Set<Voice> voices = tts.getVoices();
            if (voices != null && !voices.isEmpty()) {
                Voice bestVoice = null;
                int bestScore = Integer.MIN_VALUE;

                for (Voice voice : voices) {
                    if (voice == null || voice.getLocale() == null) continue;
                    Set<String> features = voice.getFeatures();
                    if (
                        features != null &&
                        features.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)
                    ) {
                        continue;
                    }
                    if (offlineOnly && voice.isNetworkConnectionRequired()) {
                        continue;
                    }

                    Locale vLocale = voice.getLocale();
                    String vLang = vLocale.getLanguage() != null
                        ? vLocale.getLanguage().toLowerCase(Locale.ROOT)
                        : "";
                    String reqLangCode = isArabicRequest
                        ? "ar"
                        : Locale.forLanguageTag(normalized)
                            .getLanguage()
                            .toLowerCase(Locale.ROOT);
                    if (!vLang.equals(reqLangCode)) {
                        continue;
                    }

                    int score = 0;
                    if (!voice.isNetworkConnectionRequired()) {
                        score += 100;
                    }

                    String nameLower = voice.getName() != null
                        ? voice.getName().toLowerCase(Locale.ROOT)
                        : "";
                    if (!nameLower.contains("server") && !nameLower.contains("network")) {
                        score += 30;
                    }

                    if (isArabicRequest) {
                        String country = vLocale.getCountry() != null
                            ? vLocale.getCountry().toUpperCase(Locale.ROOT)
                            : "";
                        if ("SA".equals(country)) {
                            score += 20;
                        } else if ("XA".equals(country) || country.isEmpty()) {
                            score += 15;
                        }

                        if (
                            nameLower.contains("male") ||
                            nameLower.contains("-ard-") ||
                            nameLower.contains("-arm-") ||
                            nameLower.contains("hamed") ||
                            nameLower.contains("shakir") ||
                            nameLower.contains("tariq") ||
                            nameLower.contains("maged") ||
                            nameLower.contains("naayf")
                        ) {
                            score += 25;
                        }

                        if (
                            nameLower.contains("female") ||
                            nameLower.contains("-arz-") ||
                            nameLower.contains("-arc-") ||
                            nameLower.contains("-are-") ||
                            nameLower.contains("hoda") ||
                            nameLower.contains("laila") ||
                            nameLower.contains("salma")
                        ) {
                            score -= 15;
                        }
                    } else if (
                        vLocale.toLanguageTag().equalsIgnoreCase(normalized)
                    ) {
                        score += 20;
                    }

                    int quality = voice.getQuality();
                    if (quality >= Voice.QUALITY_HIGH) {
                        score += 10;
                    } else if (quality >= Voice.QUALITY_NORMAL) {
                        score += 5;
                    }

                    if (score > bestScore) {
                        bestScore = score;
                        bestVoice = voice;
                    }
                }

                if (bestVoice != null) {
                    int setResult = tts.setVoice(bestVoice);
                    Log.i(
                        TAG,
                        "Selected voice=" +
                        bestVoice.getName() +
                        " locale=" +
                        bestVoice.getLocale().toLanguageTag() +
                        " networkRequired=" +
                        bestVoice.isNetworkConnectionRequired() +
                        " offlineOnly=" +
                        offlineOnly +
                        " result=" +
                        setResult
                    );
                    if (setResult >= TextToSpeech.SUCCESS) {
                        return true;
                    }
                }
            }
        } catch (Exception ex) {
            Log.w(TAG, "Failed inspecting TTS voices, falling back to locale: " + ex.getMessage());
        }

        return selectBestLocale(requestedLang);
    }

    private boolean selectBestLocale(String requestedLang) {
        if (tts == null) return false;
        String normalized = requestedLang != null ? requestedLang.trim() : "ar-SA";
        boolean isArabicRequest = normalized.toLowerCase(Locale.ROOT).startsWith("ar");
        Locale[] candidates = isArabicRequest
            ? new Locale[] {
                Locale.forLanguageTag(normalized),
                Locale.forLanguageTag("ar-SA"),
                Locale.forLanguageTag("ar-XA"),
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
        File tempFileToDelete = null;
        MediaPlayer playerToRelease = null;
        synchronized (lock) {
            prevPending = pendingSpeakCall;
            pendingSpeakCall = null;
            prevActive = activeSpeakCall;
            activeSpeakCall = null;
            activeUtteranceId = null;
            activeText = null;
            activeLang = null;
            tempFileToDelete = activeTempFile;
            activeTempFile = null;
            playerToRelease = activePlayer;
            activePlayer = null;
            if (tts != null) {
                try {
                    tts.stop();
                } catch (Exception ignored) {}
            }
        }
        releasePlayer(playerToRelease);
        abandonAudioFocus();
        safeDeleteFile(tempFileToDelete);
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
        File tempFileToDelete = null;
        MediaPlayer playerToRelease = null;
        synchronized (lock) {
            pendingSpeakCall = null;
            activeSpeakCall = null;
            activeUtteranceId = null;
            activeText = null;
            activeLang = null;
            tempFileToDelete = activeTempFile;
            activeTempFile = null;
            playerToRelease = activePlayer;
            activePlayer = null;
            if (tts != null) {
                try {
                    tts.stop();
                    tts.shutdown();
                } catch (Exception ignored) {}
                tts = null;
            }
            ttsReady = false;
        }
        releasePlayer(playerToRelease);
        abandonAudioFocus();
        safeDeleteFile(tempFileToDelete);
        cleanupStaleTempFiles();
        super.handleOnDestroy();
    }
}
