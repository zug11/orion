import { afterEach, describe, expect, it, vi } from "vitest";
import projector from "../../docs/visualise-drawings/examples/projector.json";
import violin from "../../docs/visualise-drawings/examples/violin.json";
import { visualArtifactMarker } from "./visualArtifactMarkdown";
import { MAX_ARTIFACT_PREVIOUS, parseArtifactGenerationInput, parseVisualArtifact, type VisualArtifact } from "./visualArtifacts";
import { describePreviousVisuals, extendVisualLineage, forgetVisualLineages, repeatsVisual, startVisualLineage,
  subscribeVisualLineages, visualLineage, type VisualRequest } from "./visualRetry";

const cycle = parseVisualArtifact(projector.revised);
const drawing = parseVisualArtifact(violin.revised);
const text = (title: string): VisualArtifact => ({ version: 1, format: "explainer", title, blocks: [{ kind: "text", text: "The claw pulls the film." }] });
const request: VisualRequest = { source: projector.request.source, format: "auto", guidance: "", review: false };
afterEach(forgetVisualLineages);

describe("retrying a generated visual", () => {
  it("describes earlier visuals by format, title and labels within the provider allowance", () => {
    expect(describePreviousVisuals([])).toBeUndefined();
    expect(describePreviousVisuals([cycle])).toBe(
      'Cycle titled "One frame per claw stroke": cycle through Engage, Pull down, Release and return, Project');
    const described = describePreviousVisuals([text("Oldest"), cycle, drawing, text("Newest")])!;
    // The three most recent, oldest first, each on its own line.
    expect(described.split("\n")).toHaveLength(3);
    expect(described).not.toContain("Oldest");
    expect(described.split("\n")[1]).toMatch(/^Explainer titled "The violin, from tailpiece to scroll": portrait drawing of Paired sound holes, /u);
    expect(described.endsWith('Explainer titled "Newest": text')).toBe(true);
    // A long title cannot crowd out the allowance or break the packet.
    const long = describePreviousVisuals([text("A ".repeat(150) + "🎬"), text("B ".repeat(150)), text("C ".repeat(150))])!;
    expect(long.length).toBeLessThanOrEqual(MAX_ARTIFACT_PREVIOUS);
    expect(long.split("\n").every(line => line.length <= 190)).toBe(true);
    expect(parseArtifactGenerationInput({ source: "A claw.", format: "auto", guidance: "", previous: long }).previous).toBe(long);
  });

  it("accepts the field only as bounded host text and lets a repeat be corrected in any format", () => {
    const packet = { source: "A claw.", format: "quiz", guidance: "", previous: "Quiz titled \"Claw\": quiz" };
    expect(parseArtifactGenerationInput({ ...packet, correction: "This repeats a visual." })).toMatchObject({ correction: "This repeats a visual." });
    expect(() => parseArtifactGenerationInput({ source: "A claw.", format: "quiz", guidance: "", correction: "Different." })).toThrow();
    for (const previous of ["", "  ", "x".repeat(MAX_ARTIFACT_PREVIOUS + 1), "Bell\u0007", ["Quiz"]])
      expect(() => parseArtifactGenerationInput({ ...packet, previous })).toThrow();
    expect(() => parseArtifactGenerationInput({ ...packet, format: "explainer", readSelection: true })).toThrow();
  });

  it("treats an identical document or a reused title as a repeat", () => {
    expect(repeatsVisual(cycle, [drawing])).toBe(false);
    expect(repeatsVisual(cycle, [drawing, parseVisualArtifact(projector.revised)])).toBe(true);
    expect(repeatsVisual(text("  one FRAME per claw   stroke "), [cycle])).toBe(true);
    expect(repeatsVisual(text("How the claw advances the film"), [cycle])).toBe(false);
    expect(repeatsVisual(cycle, [])).toBe(false);
  });

  it("remembers a request per generated visual in this window, growing as it is retried", () => {
    const changed = vi.fn();
    const unsubscribe = subscribeVisualLineages(changed);
    expect(visualLineage(visualArtifactMarker(cycle))).toBeUndefined();
    startVisualLineage(request, cycle);
    expect(changed).toHaveBeenCalledTimes(1);
    const lineage = visualLineage(visualArtifactMarker(cycle))!;
    expect(lineage).toMatchObject({ ...request, seen: [cycle] });
    extendVisualLineage(lineage, drawing);
    // Undo can return to the first visual; both retry from the same history.
    expect(visualLineage(visualArtifactMarker(drawing))).toBe(lineage);
    expect(visualLineage(visualArtifactMarker(cycle))).toBe(lineage);
    expect(lineage.seen).toEqual([cycle, drawing]);
    for (let i = 0; i < 8; i++) extendVisualLineage(lineage, text("Attempt " + i));
    expect(lineage.seen).toHaveLength(6);
    expect(lineage.seen[lineage.seen.length - 1].title).toBe("Attempt 7");
    // Unrelated requests eventually push the oldest visual out of memory.
    for (let i = 0; i < 32; i++) startVisualLineage(request, text("Other " + i));
    expect(visualLineage(visualArtifactMarker(cycle))).toBeUndefined();
    expect(visualLineage("<!-- not a marker -->")).toBeUndefined();
    expect(visualLineage(undefined)).toBeUndefined();
    unsubscribe();
    const calls = changed.mock.calls.length;
    startVisualLineage(request, cycle);
    expect(changed).toHaveBeenCalledTimes(calls);
  });
});
