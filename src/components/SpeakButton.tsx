"use client";

import { Loader2, Volume2 } from "lucide-react";
import { AudioWaveBars } from "@/components/RecitationVisuals";
import { type SpeechQueueItem, useSpeechStore } from "@/stores/speechStore";

interface SpeakButtonProps {
  item: SpeechQueueItem;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function SpeakButton({
  item,
  label = "Dengar",
  compact = false,
  className = "",
}: SpeakButtonProps) {
  const activeId = useSpeechStore((s) => s.activeId);
  const isPlaying = useSpeechStore((s) => s.isPlaying);
  const isLoading = useSpeechStore((s) => s.isLoading);
  const speakItem = useSpeechStore((s) => s.speakItem);

  const isActive = activeId === item.id && isPlaying;
  const isBusy = activeId === item.id && isLoading;

  return (
    <button
      type="button"
      onClick={() => speakItem(item)}
      aria-label={`${isActive ? "Hentikan" : "Dengarkan"} ${item.label}`}
      title={isActive ? "Hentikan pelafalan" : `Dengarkan ${item.label}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition ${
        compact ? "h-8 w-8" : "px-3 py-1.5 text-xs"
      } ${
        isActive
          ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
          : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
      } ${className}`}
    >
      {isBusy ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : isActive ? (
        <AudioWaveBars active size="xs" tone="light" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" />
      )}
      {!compact && <span>{isActive ? "Berhenti" : label}</span>}
    </button>
  );
}
