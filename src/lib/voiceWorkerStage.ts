import type { VoiceWorkOrder } from "./voiceResearch";

export type OfferState = "preparing" | "waiting" | "deferred" | "failed" | "shared";
export type FindingStage = OfferState | "awaiting" | undefined;

/** Research completion and delivery to the speaker have different clocks.
 * A successful handoff is never proof that someone heard the result. */
export function workerStage(job: VoiceWorkOrder, delivery?: FindingStage) {
  if (job.state === "failed") return "Needs attention";
  if (job.state === "cancelled") return "Stopped";
  if (job.state === "running") {
    if (job.phase === "routing") return "Planning";
    if (job.phase === "clarifying") return "Waiting for details";
    if (job.phase === "queued") return "Queued";
    return "Researching";
  }
  if (delivery === "preparing") return "Preparing reply";
  if (delivery === "waiting" || delivery === "awaiting") return "Waiting to speak";
  if (delivery === "failed") return "Voice summary unavailable";
  return "Ready";
}
