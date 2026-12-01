import type { Settings } from "../types";
import { asksForIllustration, generatePassageIllustration, generateVisualArtifact } from "./visualArtifactGeneration";
import type { ArtifactFormat, VisualArtifact } from "./visualArtifacts";
import type { VisualRequest, VisualRequestFormat } from "./visualRetry";

interface GenerationCallbacks {
  onModelSelected?: (label: string) => void;
  onSourceProgress?: (message: string) => void;
  onReviewStart?: () => void;
  onReviewFallback?: (message: string) => void;
}

export function wantsDrawing(format: VisualRequestFormat, guidance: string) {
  return format === "illustration" || ((format === "auto" || format === "explainer") && asksForIllustration(guidance));
}

/** The composer's first generation and every retry of it take this one route.
 * A retry passes the visuals already generated so the next one differs. */
export function generateRequestedVisual(request: VisualRequest, settings: Settings, signal: AbortSignal,
  callbacks: GenerationCallbacks = {}, previous?: readonly VisualArtifact[]): Promise<VisualArtifact> {
  const guidance = request.guidance.trim();
  if (wantsDrawing(request.format, guidance)) {
    return generatePassageIllustration(request.source, guidance, settings, signal,
      { review: request.review, ...callbacks, ...(previous && { previous }) });
  }
  const format = request.format as ArtifactFormat | "auto";
  // Keep the long-standing nine-argument call when nothing has been generated yet.
  return previous
    ? generateVisualArtifact(request.source, format, guidance, settings, signal, undefined, undefined, callbacks.onModelSelected, callbacks.onSourceProgress, previous)
    : generateVisualArtifact(request.source, format, guidance, settings, signal, undefined, undefined, callbacks.onModelSelected, callbacks.onSourceProgress);
}
