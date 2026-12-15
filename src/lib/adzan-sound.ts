export type ReminderSoundMode = "chime" | "adzan" | "silent";

let sharedAudioCtx: AudioContext | null = null;

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export function playPrayerReminderSound(mode: ReminderSoundMode): void {
  if (mode === "silent" || typeof window === "undefined") return;

  const scheduleNotes = (ctx: AudioContext) => {
    if (ctx.state !== "running") return;

    const sequence: Array<{ freq: number; start: number; dur: number }> =
      mode === "adzan"
        ? [
            { freq: 392.0, start: 0, dur: 0.45 }, // G4
            { freq: 440.0, start: 0.5, dur: 0.5 }, // A4
            { freq: 493.88, start: 1.05, dur: 0.7 }, // B4
            { freq: 440.0, start: 1.85, dur: 0.55 }, // A4
            { freq: 392.0, start: 2.5, dur: 0.9 }, // G4
          ]
        : [
            { freq: 523.25, start: 0, dur: 0.35 }, // C5
            { freq: 659.25, start: 0.32, dur: 0.45 }, // E5
            { freq: 783.99, start: 0.68, dur: 0.75 }, // G5
          ];

    for (const note of sequence) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(note.freq, ctx.currentTime + note.start);

      gain.gain.setValueAtTime(0.001, ctx.currentTime + note.start);
      gain.gain.exponentialRampToValueAtTime(
        0.12,
        ctx.currentTime + note.start + 0.06
      );
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + note.start + note.dur
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(ctx.currentTime + note.start);
      osc.stop(ctx.currentTime + note.start + note.dur + 0.05);
    }
  };

  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    if (ctx.state === "running") {
      scheduleNotes(ctx);
      return;
    }
    void ctx
      .resume()
      .then(() => {
        scheduleNotes(ctx);
      })
      .catch(() => {});
  } catch {
    // Ignore autoplay restriction errors
  }
}
