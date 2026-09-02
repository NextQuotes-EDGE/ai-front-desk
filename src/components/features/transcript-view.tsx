import { Wrench, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TranscriptSegment } from "@/types";

export function TranscriptView({
  transcript,
  fallback,
}: {
  transcript: TranscriptSegment[];
  fallback?: TranscriptSegment[];
}) {
  const segments = transcript.length > 0 ? transcript : (fallback ?? []);
  const isEmpty = segments.length === 0;

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <Sparkles className="h-6 w-6 text-muted-foreground" />
        <h3 className="mt-3 text-sm font-semibold">No transcript available</h3>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          This conversation does not have a transcript yet. The full dialogue will appear here once available.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {segments.map((seg) => {
        const isAI = seg.speaker === "ai";
        return (
          <div key={seg.id} className={cn("flex", isAI ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[80%] rounded-xl px-3.5 py-2.5",
                isAI ? "bg-primary text-primary-foreground" : "bg-muted"
              )}
            >
              <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold">
                <span>{isAI ? "AI" : "Caller"}</span>
                {seg.timestamp && (
                  <span className={cn("font-normal", isAI ? "text-primary-foreground/70" : "text-muted-foreground")}>
                    {seg.timestamp}
                  </span>
                )}
              </div>
              <p className="text-sm">{seg.text}</p>
              {(seg.toolCall || seg.confidence !== undefined) && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {seg.toolCall && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium",
                        isAI ? "bg-primary-foreground/20 text-primary-foreground" : "bg-accent text-accent-foreground"
                      )}
                    >
                      <Wrench className="h-3 w-3" />
                      {seg.toolCall}
                    </span>
                  )}
                  {seg.confidence !== undefined && (
                    <span
                      className={cn(
                        "text-[11px] tabular-nums",
                        isAI ? "text-primary-foreground/70" : "text-muted-foreground"
                      )}
                    >
                      {Math.round(seg.confidence * 100)}% confidence
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
