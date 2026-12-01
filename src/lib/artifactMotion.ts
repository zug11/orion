import { object, list, literal as text, finite as num, oneOf } from "./artifactValidation";
import { DRAWING_TONES, parseDrawingPigment, parseDrawingShape, readDrawingPath, type DrawingShape, type DrawingTone } from "./artifactIllustration";

export type MotionFrame = {
  at: number;
  x?: number;
  y?: number;
  angle?: number;
  scaleX?: number;
  scaleY?: number;
  opacity?: number;
};
export interface MotionMark {
  d: string;
  tone: DrawingTone;
  pigment?: string;
  filled?: boolean;
  strokeWidth?: number;
  fillOpacity?: number;
  fillRule?: "nonzero" | "evenodd";
  details?: DrawingShape[];
  pivot?: [number, number];
  motion?: MotionFrame[];
}
export interface MotionDrawing { label: string; marks: MotionMark[] }
export interface MotionPhase { at: number; label: string; caption: string; quote: string }
type MotionContent = {
  label: string;
  unit: string;
  period: number;
  passage: string;
  phases: MotionPhase[];
  views: MotionDrawing[];
};
export type ArtifactMotion = ({ kind: "cycle" } | { kind: "linkedViews" }) & MotionContent;

function invalid(reason: string): never {
  throw new Error(`Orion could not read this moving diagram. ${reason}`);
}
function checkOrder(items: { at: number }[]) {
  if (items[0].at !== 0 || items.some((item, i) => i > 0 && item.at <= items[i - 1].at))
    invalid("Positions must start at zero and increase in order.");
}

const FRAME_LIMITS = { x: [-240, 240], y: [-160, 160], angle: [-1440, 1440], scaleX: [0, 4], scaleY: [0, 4], opacity: [0, 1] } as const;
type Attribute = keyof typeof FRAME_LIMITS;
const attributes = Object.keys(FRAME_LIMITS) as Attribute[];

function mark(raw: unknown, period: number, wraps: boolean): MotionMark {
  const obj = object(raw, ["d", "tone", "pigment", "filled", "strokeWidth", "fillOpacity", "fillRule", "details", "pivot", "motion"]);
  const d = text(obj.d, 1800);
  readDrawingPath(d, [240, 160]);
  const tone = obj.tone as DrawingTone;
  if (!DRAWING_TONES.includes(tone)) return invalid("Unknown drawing tone.");
  const result: MotionMark = { d, tone };
  if (obj.pigment !== undefined) result.pigment = parseDrawingPigment(obj.pigment);
  if (obj.filled !== undefined) {
    if (typeof obj.filled !== "boolean") return invalid("Invalid fill.");
    result.filled = obj.filled;
  }
  if (obj.strokeWidth !== undefined) result.strokeWidth = num(obj.strokeWidth, 0.25, 4);
  if (obj.fillOpacity !== undefined) result.fillOpacity = num(obj.fillOpacity, 0, 1);
  if (obj.fillRule !== undefined) result.fillRule = oneOf(obj.fillRule, ["nonzero", "evenodd"] as const);
  if (obj.details !== undefined) result.details = list(obj.details, 1, 24, item => {
    const detail = parseDrawingShape(item, [240, 160]);
    if (detail.paint === "level") return invalid("Use a motion keyframe to change a level in this view.");
    return detail;
  });
  if (obj.pivot !== undefined) {
    if (!Array.isArray(obj.pivot) || obj.pivot.length !== 2) return invalid("Invalid pivot.");
    result.pivot = [num(obj.pivot[0], 0, 240), num(obj.pivot[1], 0, 160)];
  }
  if (obj.motion !== undefined) {
    const frames = list(obj.motion, 2, 24, rawFrame => {
      const frame = object(rawFrame, ["at", ...attributes]);
      const value: MotionFrame = { at: num(frame.at, 0, period) };
      for (const key of attributes) if (frame[key] !== undefined)
        value[key] = num(frame[key], FRAME_LIMITS[key][0], FRAME_LIMITS[key][1]);
      return value;
    });
    checkOrder(frames);
    if (frames[frames.length - 1].at !== period) return invalid("Movement must cover the full control range.");
    if (wraps) {
      const first = frames[0], last = frames[frames.length - 1];
      for (const key of attributes) {
        const difference = frameValue(last, key) - frameValue(first, key);
        if (key === "angle" ? Math.abs(difference / 360 - Math.round(difference / 360)) > 1e-9 : difference !== 0)
          return invalid("The drawing must return to its starting pose at the end of a cycle.");
      }
    }
    result.motion = frames;
  }
  return result;
}

export function parseArtifactMotion(raw: unknown): ArtifactMotion {
  const obj = object(raw, ["kind", "label", "unit", "period", "passage", "phases", "views"]);
  const kind = obj.kind;
  if (kind !== "cycle" && kind !== "linkedViews") return invalid("Unknown moving diagram.");
  const period = num(obj.period, 0, 1e9);
  if (period <= 0) return invalid("The control range must be positive.");
  const passage = text(obj.passage, 12000);
  const phases = list(obj.phases, 2, 12, item => {
    const p = object(item, ["at", "label", "caption", "quote"]);
    const at = num(p.at, 0, period);
    if (kind === "cycle" && at === period) return invalid("The end of the cycle returns to its beginning.");
    const quote = text(p.quote, 400);
    if (!passage.includes(quote)) return invalid("A phase quote could not be found in its passage.");
    return { at, label: text(p.label, 80), caption: text(p.caption, 600), quote };
  });
  checkOrder(phases);
  const count = kind === "cycle" ? 1 : 2;
  const views = list(obj.views, count, count, item => {
    const view = object(item, ["label", "marks"]);
    const marks = list(view.marks, 1, 32, m => mark(m, period, kind === "cycle"));
    if (marks.reduce((count, m) => count + 1 + (m.details?.length ?? 0), 0) > 192)
      return invalid("A moving view can contain up to 192 shapes including its details.");
    if (!marks.some(m => m.motion?.some((frame, i, frames) =>
      i > 0 && attributes.some(key => frameValue(frame, key) !== frameValue(frames[i - 1], key)))))
      return invalid("Each view must respond to the control.");
    return { label: text(view.label, 80), marks };
  });
  return { kind, label: text(obj.label, 80), unit: text(obj.unit, 24, true), period, passage, phases, views };
}

const defaults: Record<Attribute, number> = { x: 0, y: 0, angle: 0, scaleX: 1, scaleY: 1, opacity: 1 };
function frameValue(frame: MotionFrame, key: Attribute) {
  return frame[key] ?? defaults[key];
}

// Transform attributes are literal keyframes. Each missing field takes its
// neutral value at that frame; angles may span a full turn across two frames.
export function sampleMotion(frames: MotionFrame[], position: number): Record<Attribute, number> {
  const upper = frames.findIndex(frame => frame.at >= position);
  const end = frames[upper < 0 ? frames.length - 1 : upper];
  const start = upper <= 0 ? end : frames[upper - 1];
  const t = end.at === start.at ? 0 : (position - start.at) / (end.at - start.at);
  const result = { ...defaults };
  for (const key of attributes) {
    const low = frameValue(start, key);
    result[key] = low + t * (frameValue(end, key) - low);
  }
  return result;
}

export function phaseAt(phases: MotionPhase[], position: number) {
  const next = phases.findIndex(phase => phase.at > position);
  return phases[next < 0 ? phases.length - 1 : Math.max(0, next - 1)];
}

type Channel = { times: number[]; values: number[]; key: Attribute };

// Channels that move for most of a cycle (a turning shutter, crank or piston)
// say little about which phase is showing, even when their sampled keyframes
// happen to repeat a value.
const AMBIENT_SHARE = .75;

function phaseChannels(block: ArtifactMotion): Channel[] {
  const channels: Channel[] = [];
  for (const view of block.views) for (const mark of view.marks) {
    if (!mark.motion) continue;
    const times = mark.motion.map(frame => frame.at);
    for (const key of attributes) {
      const values = mark.motion.map(frame => frameValue(frame, key));
      let moving = 0;
      for (let i = 1; i < values.length; i++) if (values[i] !== values[i - 1]) moving += times[i] - times[i - 1];
      if (moving > 0 && moving < AMBIENT_SHARE * block.period) channels.push({ times, values, key });
    }
  }
  return channels;
}

/** The end of the movement a channel is making at `time`, following it while
 * it continues in the same direction; undefined when it is holding still. */
function settles(channel: Channel, time: number) {
  const { times, values, key } = channel;
  let i = times.findIndex(at => at > time);
  if (i <= 0) return undefined;
  const direction = Math.sign(values[i] - values[i - 1]);
  // Something fading away belongs to the state the phase is leaving.
  if (direction === 0 || (key === "opacity" && direction < 0)) return undefined;
  while (i + 1 < times.length && Math.sign(values[i + 1] - values[i]) === direction) i++;
  return times[i];
}

/** The position that shows a cycle phase. Authors place a phase where its
 * movement begins, so a phase opening with a distinctive movement (a claw
 * entering a hole, a valve opening) is shown where that movement settles,
 * within the phase. A phase that opens on a held state, and every linked-view
 * position, is shown exactly where it is placed. */
export function phasePose(block: ArtifactMotion, index: number) {
  const phase = block.phases[index];
  if (block.kind !== "cycle") return phase.at;
  const end = block.phases[index + 1]?.at ?? block.period;
  const settled = phaseChannels(block).map(channel => settles(channel, phase.at)).filter(at => at !== undefined);
  return settled.length ? Math.min(end, Math.max(...settled)) : phase.at;
}
