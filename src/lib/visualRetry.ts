import { visualArtifactMarker } from "./visualArtifactMarkdown";
import { artifactFormatNames, MAX_ARTIFACT_PREVIOUS, type ArtifactFormat, type VisualArtifact } from "./visualArtifacts";

export type VisualRequestFormat = ArtifactFormat | "auto" | "illustration";
export interface VisualRequest {
  source: string;
  format: VisualRequestFormat;
  guidance: string;
  review: boolean;
}
/** One reader request and every visual generated for it in this window, oldest first. */
export interface VisualLineage extends VisualRequest { seen: VisualArtifact[] }

const MAX_LINEAGES = 32;
const MAX_SEEN = 6;
// Insertion order doubles as age. A request lives in this window only and is
// never saved, so Retry is offered for visuals generated since the window opened.
const lineages = new Map<string, VisualLineage>();
const listeners = new Set<() => void>();
/** A visual already on screen learns that it can be retried. */
export function subscribeVisualLineages(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function remember(artifact: VisualArtifact, lineage: VisualLineage) {
  let marker: string;
  try { marker = visualArtifactMarker(artifact); } catch { return; }
  lineages.delete(marker);
  lineages.set(marker, lineage);
  while (lineages.size > MAX_LINEAGES) lineages.delete(lineages.keys().next().value!);
  for (const listener of [...listeners]) listener();
}

/** Call once the first visual for a request has entered the note. */
export function startVisualLineage(request: VisualRequest, artifact: VisualArtifact) {
  remember(artifact, { ...request, seen: [artifact] });
}
/** Call once a retried visual has replaced an earlier one in the note. */
export function extendVisualLineage(lineage: VisualLineage, artifact: VisualArtifact) {
  lineage.seen = [...lineage.seen, artifact].slice(-MAX_SEEN);
  remember(artifact, lineage);
}
export function visualLineage(marker: unknown) {
  return typeof marker === "string" ? lineages.get(marker) : undefined;
}
export function forgetVisualLineages() {
  lineages.clear();
  for (const listener of [...listeners]) listener();
}

function describe(artifact: VisualArtifact) {
  const parts = artifact.blocks.map(block => {
    if (block.kind === "illustration") return `${block.view} drawing${block.handles ? ", draggable" : ""}${block.animation ? ", animated" : ""}`
      + ` of ${block.parts.filter(part => part.selectable).map(part => part.name).join(", ")}`;
    if (block.kind === "cycle" || block.kind === "linkedViews") return `${block.kind === "cycle" ? "cycle" : "linked views"} through ${block.phases.map(phase => phase.label).join(", ")}`;
    return block.kind;
  });
  const format = artifact.format === "custom" ? "Custom layout" : artifactFormatNames[artifact.format];
  const text = `${format} titled "${artifact.title}": ${[...new Set(parts)].join("; ")}`.replace(/\s+/gu, " ");
  return text.length > 190 ? text.slice(0, 189).replace(/[\uD800-\uDBFF]$/u, "") + "…" : text;
}

/** The bounded account of earlier visuals that a retry sends to the provider.
 * It holds titles and labels the reader already has, never their note. */
export function describePreviousVisuals(seen: readonly VisualArtifact[]) {
  const lines: string[] = [];
  // Keep the most recent visuals when the allowance runs out.
  for (const artifact of seen.slice().reverse()) {
    const line = describe(artifact);
    if (lines.length === 3 || lines.join("\n").length + line.length + 1 > MAX_ARTIFACT_PREVIOUS) break;
    lines.unshift(line);
  }
  return lines.length ? lines.join("\n") : undefined;
}

const title = (artifact: VisualArtifact) => artifact.title.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
/** A retry is a repeat when it returns an earlier document or reuses an earlier title. */
export function repeatsVisual(artifact: VisualArtifact, seen: readonly VisualArtifact[]) {
  const document = JSON.stringify(artifact);
  return seen.some(earlier => title(earlier) === title(artifact) || JSON.stringify(earlier) === document);
}
