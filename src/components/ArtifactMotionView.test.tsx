import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import projector from "../../docs/visualise-drawings/examples/projector.json";
import artwork from "../lib/fixtures/mcpVisualArtwork.json";
import fixtures from "../lib/fixtures/mcpVisualMotion.json";
import { parseArtifactMotion, phasePose, sampleMotion, type ArtifactMotion } from "../lib/artifactMotion";
import { ArtifactMotionSnapshot, ArtifactMotionView } from "./ArtifactMotionView";

const engine = parseArtifactMotion(fixtures[0].artifact.blocks[0]);
const moon = parseArtifactMotion(fixtures[1].artifact.blocks[0]);
const film = (edition: "baseline" | "revised") =>
  parseArtifactMotion(projector[edition].blocks.find(block => block.kind === "cycle"));
const poses = (block: ArtifactMotion) => block.phases.map((_, i) => phasePose(block, i));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("moving diagrams", () => {
  it("shares its strict wire fixtures with MCP and interpolates between keyframes", () => {
    for (const { artifact, valid } of fixtures) {
      const parse = () => parseArtifactMotion(artifact.blocks[0]);
      if (valid) expect(parse()).toEqual(artifact.blocks[0]);
      else expect(parse).toThrow();
    }
    const sampled = sampleMotion([{ at: 0, x: 0, opacity: 1 }, { at: 4, x: 8, opacity: 0 }], 1);
    expect(sampled).toEqual({ x: 2, y: 0, angle: 0, opacity: .75, scaleX: 1, scaleY: 1 });
  });

  it("keeps the cutout, shadows and detail strokes on the same moving assembly in the viewer and in print", () => {
    const block = parseArtifactMotion(artwork[1].artifact.blocks[0]);
    const { container, unmount } = render(<ArtifactMotionView block={block}/>);
    const group = container.querySelector("svg.artifact-motion__diagram > g")!;
    const geometry = group.innerHTML;
    expect((group as SVGElement).style.getPropertyValue("--drawing-material")).toContain("#517c98");
    expect(group.querySelectorAll('path[fill-rule="evenodd"]')).toHaveLength(2);
    expect(group.querySelector("line")).toHaveAttribute("stroke-width", "0.25");
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(group).toHaveAttribute("opacity", "0.5");
    expect(group.getAttribute("transform")).toContain("translate(16 0)");
    expect(group.innerHTML).toBe(geometry);
    unmount();
    const printed = render(<ArtifactMotionSnapshot block={block}/>);
    expect(printed.container.querySelectorAll('path[fill-rule="evenodd"]')).toHaveLength(4);
  });

  it("bounds the geometry of each mark and of each complete view", () => {
    const block = parseArtifactMotion(artwork[1].artifact.blocks[0]);
    const mark = block.views[0].marks[0];
    const detail = mark.details![0];
    const parse = (groups: number, details: number) => parseArtifactMotion({
      ...block, views: [{ ...block.views[0], marks: Array(groups).fill({ ...mark, details: Array(details).fill(detail) }) }],
    });
    expect(() => parse(1, 24)).not.toThrow();
    expect(() => parse(1, 25)).toThrow();
    expect(() => parse(8, 23)).not.toThrow();
    expect(() => parse(8, 24)).toThrow();
  });

  it("turns the cycle from the dial, slider and phase chips while highlighting the quoted sentence", () => {
    const { container } = render(<ArtifactMotionView block={engine}/>);
    const slider = screen.getByRole("slider", { name: "Crank angle" });
    const dial = screen.getByRole("slider", { name: "Turn Crank angle" });
    // Exhaust begins at 540° and is shown once its valve has fully opened.
    fireEvent.click(screen.getByRole("button", { name: "Exhaust" }));
    expect(slider).toHaveAttribute("aria-valuetext", "612°");
    fireEvent.click(screen.getByText("Source passage"));
    expect(container.querySelector("mark")).toHaveTextContent(engine.phases[3].quote);
    fireEvent.keyDown(dial, { key: "End" });
    expect(screen.getByRole("button", { name: "Intake" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(dial, { key: "ArrowRight" });
    expect(slider).toHaveAttribute("aria-valuetext", "7.2°");
    fireEvent.change(slider, { target: { value: 180 } });
    expect(container.querySelector("mark")).toHaveTextContent(engine.phases[1].quote);
    expect(screen.getByRole("button", { name: "Compression" })).toHaveAttribute("aria-pressed", "true");
  });

  it("shows each phase where its opening movement settles rather than the instant before it", () => {
    // The claw enters the perforation during Engage and has finished entering
    // when Pull down begins; release is shown once the tip has cleared the hole.
    expect(poses(film("revised"))).toEqual([.3, 1.15, 1.42, 1.95]);
    expect(poses(film("baseline"))).toEqual([1, 2, 2.4, 3]);
    // The crank, piston and rod move for most of the cycle and do not decide a
    // phase. Power opens on the held spark, so it stays where it is placed.
    expect(poses(engine)).toEqual([72, 180, 360, 612]);
    // Linked-view positions are stated readings and are never moved.
    expect(poses(moon)).toEqual(moon.phases.map(phase => phase.at));
    const door = parseArtifactMotion(artwork[1].artifact.blocks[0]);
    expect(poses(door)).toEqual([0, 1]);
  });

  it("keeps the chosen phase and caption while showing its settled pose", () => {
    const block = film("revised");
    const { container } = render(<ArtifactMotionView block={block}/>);
    const slider = screen.getByRole("slider", { name: block.label });
    const claw = container.querySelectorAll("svg.artifact-motion__diagram > *")[9];
    expect(claw.getAttribute("transform")).toContain("translate(12 0)");
    fireEvent.click(screen.getByRole("button", { name: "Engage" }));
    expect(slider).toHaveValue("0.3");
    expect(claw.getAttribute("transform")).toContain("translate(0 0)");
    expect(screen.getByRole("button", { name: "Engage" })).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector(".artifact-motion__caption")).toHaveTextContent(block.phases[0].caption);
    fireEvent.click(screen.getByRole("button", { name: "Pull down" }));
    expect(claw.getAttribute("transform")).toContain("translate(0 24)");
    expect(screen.getByRole("button", { name: "Pull down" })).toHaveAttribute("aria-pressed", "true");
    // Any other change of position reports the phase that contains it.
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Release and return" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.change(slider, { target: { value: .3 } });
    expect(screen.getByRole("button", { name: "Pull down" })).toHaveAttribute("aria-pressed", "true");
    cleanup();
    const printed = render(<ArtifactMotionSnapshot block={block}/>);
    expect(screen.getByRole("heading", { name: "Engage · 0" })).toBeVisible();
    const firstClaw = printed.container.querySelectorAll("svg.artifact-motion__diagram")[0].children[9];
    expect(firstClaw.getAttribute("transform")).toContain("translate(0 0)");
  });

  it("plays only on request, wraps at the full turn, and stops on manual control and unmount", () => {
    const callbacks = new Map<number, FrameRequestCallback>();
    let nextId = 0;
    vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => { callbacks.set(++nextId, fn); return nextId; });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => { callbacks.delete(id); });
    const now = vi.spyOn(performance, "now").mockReturnValue(100);
    try {
      const { unmount } = render(<ArtifactMotionView block={engine}/>);
      expect(callbacks.size).toBe(0);
      const frame = (ms: number) => {
        const callback = callbacks.get(nextId)!;
        callbacks.delete(nextId);
        act(() => callback(100 + ms));
      };
      fireEvent.click(screen.getByRole("button", { name: "Play cycle" }));
      frame(3000);
      expect(screen.getByRole("button", { name: "Compression" })).toHaveAttribute("aria-pressed", "true");
      frame(12000);
      expect(screen.getByRole("button", { name: "Intake" })).toHaveAttribute("aria-pressed", "true");
      fireEvent.click(screen.getByRole("button", { name: "Power" }));
      expect(callbacks.size).toBe(0);
      fireEvent.click(screen.getByRole("button", { name: "Play cycle" }));
      unmount();
      expect(callbacks.size).toBe(0);
    } finally { now.mockRestore(); }
  });

  it("updates both perspectives and their quoted passage as one continuous position changes", () => {
    const { container } = render(<ArtifactMotionView block={moon}/>);
    const orbit = screen.getByRole("img", { name: moon.views[0].label });
    const disc = screen.getByRole("img", { name: moon.views[1].label });
    const initialOrbit = orbit.innerHTML, initialDisc = disc.innerHTML;
    fireEvent.click(screen.getByRole("button", { name: "First quarter" }));
    expect(orbit.innerHTML).not.toBe(initialOrbit);
    expect(disc.innerHTML).not.toBe(initialDisc);
    const slider = screen.getByRole("slider", { name: moon.label });
    expect(slider).toHaveAttribute("aria-valuetext", "7.375 days");
    fireEvent.keyDown(slider, { key: "End" });
    expect(slider).toHaveAttribute("aria-valuetext", "29.5 days");
    expect(screen.getByRole("button", { name: "Next new moon" })).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector("mark")).toHaveTextContent(moon.phases[4].quote);
  });

  it("prints every named position with the corresponding diagrams, readings and source", () => {
    const { container } = render(<ArtifactMotionSnapshot block={moon}/>);
    expect(container.querySelectorAll("figure")).toHaveLength(moon.phases.length * 2);
    expect(container.querySelectorAll("blockquote")).toHaveLength(moon.phases.length);
    expect(screen.getByRole("heading", { name: "Full moon · 14.75 days" })).toBeVisible();
    expect(screen.queryByRole("slider")).toBeNull();
  });
});
