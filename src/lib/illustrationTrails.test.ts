import { render } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import poppy from "../../docs/visualise-drawings/examples/poppy.json";
import { ArtifactIllustrationDiagram, ArtifactIllustrationSnapshot } from "../components/ArtifactIllustrationView";
import { parseArtifactIllustration, type ArtifactIllustration } from "./artifactIllustration";
import { illustrationLayout } from "./artifactIllustrationLayout";
import fixtures from "./fixtures/mcpVisualDrawingDynamics.json";
import { drawingPoses, posePoint } from "./illustrationHandles";
import { illustrationTrailAt, illustrationTrails } from "./illustrationTrails";

const capsule = parseArtifactIllustration(poppy.revised.blocks.find(block => block.kind === "illustration"));
const seeds = ["leading-seed", "second-seed", "last-seed"];

function trailAt(block: ArtifactIllustration, id: string, time: number) {
  const plan = illustrationTrails(block, illustrationLayout(block)).get(id)!;
  const pose = drawingPoses(block.handles ?? [], [], block.animation, time).get(id);
  return illustrationTrailAt(plan, time, pose ? posePoint(plan.centre, pose) : plan.centre, pose?.opacity ?? 1);
}

describe("paths of small travelling parts", () => {
  it("traces each spilled seed back to the pore it left, but not the tipping capsule", () => {
    const plans = illustrationTrails(capsule, illustrationLayout(capsule));
    expect([...plans.keys()]).toEqual(seeds);
    // Before it appears, and while it still sits in the pore, a seed has no path.
    expect(trailAt(capsule, "leading-seed", 2.3)).toBeUndefined();
    expect(trailAt(capsule, "leading-seed", 2.4)).toBeUndefined();
    expect(trailAt(capsule, "last-seed", 3.5)).toBeUndefined();
    const end = seeds.map(id => trailAt(capsule, id, 5)!);
    for (const [i, trail] of end.entries()) {
      const plan = plans.get(seeds[i])!;
      // The seed appears in the pore as it starts to fall.
      expect(plan.samples.findIndex(sample => sample.opacity > .05)).toBe(plan.origin);
      expect(trail.origin).toEqual(plan.samples[plan.origin].point);
      expect(trail.points.length).toBeGreaterThan(10);
    }
    // All three leave through the same opening on the tipped rim.
    const [x, y] = end[0].origin!;
    for (const trail of end) expect(Math.hypot(trail.origin![0] - x, trail.origin![1] - y)).toBeLessThan(8);
  });

  it("starts a carried seed's path where it leaves the tipped capsule, not where it rode", () => {
    const older = parseArtifactIllustration(poppy.baseline.blocks.find(block => block.kind === "illustration"));
    const plans = illustrationTrails(older, illustrationLayout(older));
    expect([...plans.keys()].sort()).toEqual(["last-seed", "next-seed", "seed"]);
    // The stem handle finishes tipping at 1.8 s; the first seed falls from there.
    const plan = plans.get("seed")!;
    expect(plan.samples[plan.origin].time).toBe(1.8);
    expect(trailAt(older, "seed", 1.8)).toBeUndefined();
    expect(trailAt(older, "seed", 4)!.origin).toEqual(plan.samples[plan.origin].point);
  });

  it("draws the paths beneath their seeds in the viewer and in the printed final pose", () => {
    const { container, rerender } = render(createElement(ArtifactIllustrationDiagram, { block: capsule, stage: 0, time: 2.3 }));
    expect(container.querySelectorAll("[data-drawing-trail]")).toHaveLength(0);
    rerender(createElement(ArtifactIllustrationDiagram, { block: capsule, stage: 0, time: 5 }));
    const trails = container.querySelectorAll("[data-drawing-trail]");
    expect(trails).toHaveLength(3);
    // The three seeds share one pore, which is marked once.
    expect(container.querySelectorAll("[data-drawing-trail] circle")).toHaveLength(1);
    for (const trail of trails) {
      expect(trail.getAttribute("aria-hidden")).toBe("true");
      expect(trail.nextElementSibling?.getAttribute("data-drawing-part")).toBe(trail.getAttribute("data-drawing-trail"));
    }
    const printed = render(createElement(ArtifactIllustrationSnapshot, { block: capsule }));
    const figures = printed.container.querySelectorAll("figure");
    expect(figures[figures.length - 1].querySelectorAll("[data-drawing-trail]")).toHaveLength(3);
  });

  it("leaves dragged parts, level meters and large moving assemblies without a path", () => {
    let checked = 0;
    for (const { artifact } of fixtures.filter(fixture => fixture.valid)) for (const raw of artifact.blocks) {
      if (raw.kind !== "illustration") continue;
      const block = parseArtifactIllustration(raw);
      if (block.animation) checked++;
      expect(illustrationTrails(block, illustrationLayout(block)).size).toBe(0);
    }
    expect(checked).toBeGreaterThanOrEqual(3);
  });
});
