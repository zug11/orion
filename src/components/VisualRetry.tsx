import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Settings, WritingOrigin } from "../types";
import { isSelectedAIConfigured } from "../lib/ai";
import { RotateCcw } from "../lib/icons";
import { generateRequestedVisual } from "../lib/visualRequest";
import { extendVisualLineage, subscribeVisualLineages, visualLineage } from "../lib/visualRetry";
import type { VisualArtifact } from "../lib/visualArtifacts";
import { ArtworkReviewNoticeContext } from "./ArtifactPartChatContext";
import "./VisualRetry.css";

/** Supplied by the editor that owns the note while it can accept a new visual.
 * Absent in reading mode, during review or Flow, and in a background editor. */
export const VisualRetryContext = createContext<{
  settings: Settings;
  getWritingOrigins?: () => readonly WritingOrigin[] | undefined;
} | undefined>(undefined);

/** Offers another, different attempt at a visual generated in this window.
 * The request never leaves memory; a successful retry replaces the visual in
 * one Undo step, and a failed or cancelled one leaves the note unchanged. */
export function VisualRetry({ marker, onReplace }: {
  marker: unknown;
  onReplace: (artifact: VisualArtifact, writingOrigins?: readonly WritingOrigin[]) => boolean;
}) {
  const host = useContext(VisualRetryContext);
  const notifyReviewFallback = useContext(ArtworkReviewNoticeContext);
  const request = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const lineage = useSyncExternalStore(subscribeVisualLineages, () => visualLineage(marker));
  const settings = host?.settings;
  const available = !!settings && !!lineage && isSelectedAIConfigured(settings);

  // Leaving the editor, losing the connection or changing the model cancels a
  // pending retry, exactly as it closes the Visualise composer.
  useEffect(() => () => { request.current?.abort(); request.current = null; setBusy(false); },
    [available, settings?.model, settings?.chatgptAccountId]);

  if (!available || !settings || !lineage) return null;

  async function retry() {
    if (request.current || !settings || !lineage) return;
    const controller = new AbortController();
    request.current = controller;
    setError(""); setProgress(""); setBusy(true);
    let fallbackMessage: string | undefined;
    const report = (message: string) => { if (!controller.signal.aborted) setProgress(message); };
    try {
      const result = await generateRequestedVisual(lineage, settings, controller.signal, {
        onModelSelected: label => report("Drawing model · " + label),
        onSourceProgress: report,
        onReviewStart: () => report("Reviewing drawing…"),
        onReviewFallback: message => { fallbackMessage = message; },
      }, lineage.seen);
      if (controller.signal.aborted || request.current !== controller) return;
      if (onReplace(result, host?.getWritingOrigins?.())) {
        extendVisualLineage(lineage, result);
        if (fallbackMessage) notifyReviewFallback?.(fallbackMessage);
      } else {
        setError("The note changed. Select the passage and visualise it again.");
      }
    } catch (cause) {
      if (!controller.signal.aborted && request.current === controller)
        setError(cause instanceof Error ? cause.message : "Generation failed. Try again.");
    } finally {
      if (request.current === controller) { request.current = null; setBusy(false); }
    }
  }

  return <div className="visual-retry">
    {busy ? <>
      <span className="visual-retry__status" role="status">
        <RotateCcw size={13} aria-hidden="true" className="visual-retry__spinner" />
        {progress || "Generating a different visual…"}
      </span>
      <button type="button" className="visual-retry__button" onClick={() => { request.current?.abort(); request.current = null; setBusy(false); }}>Cancel</button>
    </> : <>
      {error && <span className="visual-retry__error" role="alert">{error}</span>}
      <button type="button" className="visual-retry__button" title="Generate a different visualisation of this passage"
        aria-label="Retry with a different visualisation" onClick={retry}>
        <RotateCcw size={13} aria-hidden="true" />Retry
      </button>
    </>}
  </div>;
}
