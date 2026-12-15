export type AudioChannel = "audio" | "speech" | "adzan";

const stopHandlers = new Map<AudioChannel, () => void>();

/**
 * Registers a stop callback for an audio channel so channels stay mutually exclusive
 * without introducing circular store imports.
 */
export function registerAudioChannel(
  channel: AudioChannel,
  stopHandler: () => void
): void {
  stopHandlers.set(channel, stopHandler);
}

/**
 * Stops every other registered audio channel before starting the active channel.
 */
export function activateAudioChannel(activeChannel: AudioChannel): void {
  for (const [channel, stop] of stopHandlers.entries()) {
    if (channel !== activeChannel) {
      try {
        stop();
      } catch {
        // Ignore cleanup errors on inactive channels
      }
    }
  }
}
