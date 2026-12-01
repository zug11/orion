import type { ArtifactIllustration, DrawingPoint } from "./artifactIllustration";
import type { illustrationLayout } from "./artifactIllustrationLayout";
import { drawingPoses, posePoint } from "./illustrationHandles";

type Sample = { time: number; point: DrawingPoint; opacity: number };
export interface DrawingTrailPlan { size: number; centre: DrawingPoint; samples: Sample[]; origin: number }
export interface DrawingTrail { points: DrawingPoint[]; origin: DrawingPoint }

const SAMPLES = 96;
const VISIBLE = .05;
// A travelling detail, such as a seed, droplet or spark, is small beside the
// drawing and travels several times its own size during playback.
const MAX_SHARE = .08;
const MIN_TRAVEL = 3;

/** Plans a faint path for each small part that playback carries away from its
 * source, so a reader can still see where it came from after it has travelled.
 * The path starts where the part's own movement begins and it is visible, so a
 * seed carried while its capsule tips is traced from where it leaves. Parts a
 * reader positions by hand, and large moving assemblies, have no path. */
export function illustrationTrails(block: ArtifactIllustration, layout: ReturnType<typeof illustrationLayout>) {
  const plans = new Map<string, DrawingTrailPlan>();
  const animation = block.animation;
  if (!animation) return plans;
  const handles = block.handles ?? [];
  const played = new Set(animation.tracks.flatMap(track => "handle" in track ? [track.handle] : []));
  const manual = new Set(handles.flatMap((handle, i) => played.has(i) ? [] : handle.effects.flatMap(effect => effect.parts)));
  const moved = new Set(animation.tracks.flatMap(track =>
    "effects" in track ? track.effects.flatMap(effect => "move" in effect ? effect.parts : []) : []));
  const span = Math.max(layout.width, layout.height);
  const times = [...new Set([
    ...Array.from({ length: SAMPLES + 1 }, (_, i) => animation.duration * i / SAMPLES),
    ...animation.tracks.flatMap(track => track.keys.map(([time]) => time)),
  ])].sort((a, b) => a - b);
  const initial = handles.map(handle => handle.initial ?? 0);
  const poses = times.map(time => drawingPoses(handles, initial, animation, time));
  for (const part of block.parts) {
    if (!moved.has(part.id) || manual.has(part.id)) continue;
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const shape of part.shapes ?? []) {
      const box = layout.geometry.get(shape);
      if (!box) continue;
      left = Math.min(left, box.left); top = Math.min(top, box.top);
      right = Math.max(right, box.right); bottom = Math.max(bottom, box.bottom);
    }
    if (part.icon) {
      left = Math.min(left, part.icon.x); top = Math.min(top, part.icon.y);
      right = Math.max(right, part.icon.x + part.icon.size); bottom = Math.max(bottom, part.icon.y + part.icon.size);
    }
    if (!(right >= left && bottom >= top)) continue;
    const size = Math.max(right - left, bottom - top, 1e-6);
    if (size > MAX_SHARE * span) continue;
    const centre: DrawingPoint = [(left + right) / 2, (top + bottom) / 2];
    const own = poses.map(pose => [pose.get(part.id)?.dx ?? 0, pose.get(part.id)?.dy ?? 0]);
    const leaves = own.findIndex((step, i) => i + 1 < own.length && (own[i + 1][0] !== step[0] || own[i + 1][1] !== step[1]));
    const samples = times.map((time, i) => {
      const pose = poses[i].get(part.id);
      return { time, point: pose ? posePoint(centre, pose) : centre, opacity: pose?.opacity ?? 1 };
    });
    const origin = leaves < 0 ? -1 : samples.findIndex((sample, i) => i >= leaves && sample.opacity > VISIBLE);
    if (origin < 0) continue;
    let travel = 0;
    for (let i = origin + 1; i < samples.length; i++)
      travel += Math.hypot(samples[i].point[0] - samples[i - 1].point[0], samples[i].point[1] - samples[i - 1].point[1]);
    if (travel >= MIN_TRAVEL * size) plans.set(part.id, { size, centre, samples, origin });
  }
  return plans;
}

/** The path so far, from the planned origin to `time`, once the part is
 * visible and has moved clear of where it started. */
export function illustrationTrailAt(plan: DrawingTrailPlan, time: number, current: DrawingPoint, opacity: number): DrawingTrail | undefined {
  const start = plan.samples[plan.origin];
  if (opacity <= VISIBLE || start.time > time) return;
  const points = plan.samples.slice(plan.origin).filter(sample => sample.time < time).map(sample => sample.point);
  points.push(current);
  const origin = points[0];
  if (points.length < 2 || Math.hypot(current[0] - origin[0], current[1] - origin[1]) <= plan.size) return;
  return { points, origin };
}
