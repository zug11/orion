import { Fragment, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { ArtifactIllustration, DrawingPaint } from "../lib/artifactIllustration";
import { illustrationBadges, illustrationLayout } from "../lib/artifactIllustrationLayout";
import { animationTimeForValue, currentHandlePositions, drawingPoses, handleValueText, posePoint, poseTransform, type DrawingHandle } from "../lib/illustrationHandles";
import { illustrationPoses } from "../lib/illustrationPoses";
import { saveIllustrationSvg } from "../lib/illustrationSvg";
import { illustrationTrailAt, illustrationTrails } from "../lib/illustrationTrails";
import { drawingColors, drawingPigmentStyle, DrawingShapeView } from "./DrawingShapeView";
import { ArtifactDrawingGlyph } from "./ArtifactDrawingGlyph";
import { IllustrationHandleTrack } from "./IllustrationHandleTrack";
import { useArtifactPlayback } from "./useArtifactPlayback";
import "./ArtifactIllustrationView.css";

const opaquePaints = new Set<DrawingPaint>(["surface", "body", "shadow", "highlight"]);

function handleColor(block: ArtifactIllustration, handle: DrawingHandle) {
  const tone = block.parts.find(part => part.id === handle.effects[0].parts[0])?.tone;
  return tone && tone !== "neutral" && tone !== "ground" ? drawingColors[tone] : drawingColors.accent;
}
type DiagramProps = {
  block: ArtifactIllustration;
  stage: number;
  selected?: string;
  onSelect?: (id: string) => void;
  positions?: readonly number[];
  time?: number;
  onPosition?: (index: number, position: number) => void;
};
export function ArtifactIllustrationDiagram({ block, stage, selected, onSelect, positions, onPosition, time = 0 }: DiagramProps) {
  const layout = useMemo(() => illustrationLayout(block), [block]);
  const { left, top, width, height } = layout;
  const changes = useMemo(() => block.states?.items[stage]?.changes ?? [], [block, stage]);
  const parts = useMemo(() => block.parts.slice().sort((a, b) => (a.layer ?? 0) - (b.layer ?? 0)), [block]);
  const layers = useMemo(() => parts.map(part => {
    const change = changes.find(c => c.part === part.id);
    const shapes = change?.shapes ?? part.shapes;
    return { part, change, shapes, opaque: shapes?.some(shape => opaquePaints.has(shape.paint)) };
  }), [parts, changes]);
  const selectable = block.parts.filter((p) => p.selectable);
  const hasBadges = (!block.handles && !block.animation) || !!selected;
  const badges = useMemo(() => hasBadges ? illustrationBadges(block, changes, layout) : undefined, [block, changes, layout, hasBadges]);
  const poses = useMemo(() => drawingPoses(block.handles ?? [], positions ?? [], block.animation, time), [block, positions, time]);
  const trails = useMemo(() => illustrationTrails(block, layout), [block, layout]);
  const radius = Math.max(width, height) * 0.019;
  // Several details can leave through one opening; mark that source once.
  const sources: [number, number][] = [];
  return (
    <svg
      className="artifact-illustration__figure"
      viewBox={`${left} ${top} ${width} ${height}`}
      role="img"
      aria-label={`Illustration of ${selectable.map((p) => p.name).join(", ")}`}
      width="100%"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {layers.map(({ part, change, shapes, opaque }) => {
        if (change?.hidden) return null;
        const pose = poses.get(part.id);
        const level = pose?.level ?? change?.level ?? part.level;
        const dim = selected && selected !== part.id;
        const plan = trails.get(part.id);
        const trail = plan && illustrationTrailAt(plan, time, pose ? posePoint(plan.centre, pose) : plan.centre, pose?.opacity ?? 1);
        const marked = trail && !sources.some(([x, y]) => Math.hypot(trail.origin[0] - x, trail.origin[1] - y) < plan.size);
        if (trail && marked) sources.push(trail.origin);
        return (
          <Fragment key={part.id}>
          {trail && (
            // Beneath its own part: the path rises out of the opening it left.
            <g data-drawing-trail={part.id} aria-hidden="true" fill="none" stroke="var(--text-soft, #686b70)"
              strokeOpacity={dim ? 0.3 : 0.75} strokeWidth={radius * 0.14}>
              <polyline points={trail.points.map(point => point.join(",")).join(" ")}
                strokeDasharray={`${radius * 0.4} ${radius * 0.45}`} />
              {marked && <circle cx={trail.origin[0]} cy={trail.origin[1]} r={Math.max(plan.size * 0.6, radius * 0.35)} />}
            </g>
          )}
          <g
            data-drawing-part={part.id}
            data-selectable={part.selectable || undefined}
            opacity={(pose?.opacity ?? 1) * (dim ? 0.44 : part.selectable || change?.emphasis || opaque ? 1 : 0.66)}
            transform={poseTransform(pose)}
            pointerEvents={pose?.opacity === 0 ? "none" : undefined}
            color={drawingColors[part.tone]}
            style={drawingPigmentStyle(part.pigment)}
            onClick={part.selectable && onSelect ? () => onSelect(part.id) : undefined}
          >
            {shapes?.map((shape, i) => (
              <DrawingShapeView key={i} shape={shape} level={level} />
            ))}
            {part.icon && <ArtifactDrawingGlyph icon={part.icon} level={level} />}
          </g>
          </Fragment>
        );
      })}
      {selectable.map((part, i) => {
        const base = badges?.get(part.id);
        if (!base || ((block.handles || block.animation) && selected !== part.id)) return null;
        const pose = poses.get(part.id);
        const [x, y] = pose ? posePoint([base.x, base.y], pose) : [base.x, base.y];
        const anchor = pose ? posePoint(base.anchor, pose) : base.anchor;
        const active =
          selected === part.id || (!selected && changes.some((c) => c.part === part.id && c.emphasis));
        return (
          <g
            key={part.id}
            transform={`translate(${x} ${y})`}
            data-drawing-badge={part.id}
            aria-hidden="true"
            onClick={onSelect ? () => onSelect(part.id) : undefined}
          >
            {base.leader && (
              <line
                x1={0}
                y1={0}
                x2={anchor[0] - x}
                y2={anchor[1] - y}
                stroke="var(--text-soft, #686b70)"
                strokeWidth={radius * 0.12}
              />
            )}
            <circle
              r={radius}
              fill={active ? "var(--va-accent, #7665ba)" : "var(--surface-raised, var(--surface-1, #fff))"}
              stroke="var(--line-strong, #687078)"
              strokeWidth={radius * 0.12}
            />
            <text
              dy=".34em"
              textAnchor="middle"
              fill={active ? "var(--surface-1, #fff)" : "var(--text, #202428)"}
              fontFamily="system-ui,sans-serif"
              fontWeight="600"
              fontSize={radius * 1.15}
            >
              {i + 1}
            </text>
          </g>
        );
      })}
      {onPosition && block.handles?.map((handle, i) => <IllustrationHandleTrack key={i} handle={handle} color={handleColor(block,handle)}
        value={positions?.[i] ?? handle.initial ?? 0} radius={radius * .7} onChange={value => onPosition(i, value)} />)}
    </svg>
  );
}

export function ArtifactIllustrationView({
  block,
  title,
  onAskPart,
  visible = true,
}: {
  block: ArtifactIllustration;
  title?: string;
  onAskPart?: (context: string) => void;
  visible?: boolean;
}) {
  const [chosenStage, setChosenStage] = useState(0);
  const [manual, setManual] = useState(() => block.handles?.map(h => h.initial ?? 0) ?? []);
  const [selected, setSelected] = useState<string>();
  const container = useRef<HTMLDivElement>(null);
  const duration = block.animation?.duration ?? ((block.states?.items.length ?? 1) - 1) * 1.5;
  const playback = useArtifactPlayback(duration, block.animation?.loop ?? false, visible, container);
  const positions = useMemo(() => currentHandlePositions(block.handles ?? [], manual, block.animation, playback.time),
    [block, manual, playback.time]);
  const moveHandle = (index: number, value: number) => {
    const track = block.animation?.tracks.find(t => "handle" in t && t.handle === index);
    if (track) playback.seek(animationTimeForValue(track.keys, value, playback.time));
    else setManual(previous => previous[index] === value ? previous : previous.map((p, i) => i === index ? value : p));
  };
  const stage = block.animation ? chosenStage : Math.floor(playback.time / 1.5);
  const setStage = (next: number) => block.animation ? setChosenStage(next) : playback.seek(next * 1.5);
  const [saveError, setSaveError] = useState("");
  const group = useRef<HTMLDivElement>(null);
  const detailId = useId();
  const controlId = useId();
  const activeStage = block.states?.items[stage];
  const activeParts = block.parts.filter(
    (p) => p.selectable && !activeStage?.changes.some((c) => c.part === p.id && c.hidden)
  );
  const part = activeParts.find((p) => p.id === selected);
  const toggle = (id: string) => setSelected(id === selected ? undefined : id);
  function stepPart(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    const count = activeParts.length;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = (i + 1) % count;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = (i + count - 1) % count;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    setSelected(activeParts[next].id);
    group.current?.querySelectorAll("button")[next]?.focus();
  }
  const quote = part?.quote;
  const start = quote ? block.passage.indexOf(quote) : -1;
  const numbered = block.parts.filter((p) => p.selectable);
  return (
    <div className="artifact-illustration" ref={container}>
      <ArtifactIllustrationDiagram block={block} stage={stage} selected={part?.id} onSelect={toggle}
        positions={positions} onPosition={moveHandle} time={playback.time} />
      {duration > 0 && <div className="artifact-illustration__playback">
        <button type="button" className="visual-artifact__minor-button" onClick={playback.toggle}
          aria-label={(playback.playing ? "Pause " : playback.time === duration ? "Replay " : "Play ") + (block.animation?.label ?? "stages")}>
          {playback.playing ? "Pause" : playback.time === duration ? "Replay" : "Play"} {block.animation?.label ?? "stages"}
        </button>
        {block.animation && <label>
          <input type="range" min={0} max={duration} step="any" value={playback.time} aria-label="Animation time"
            aria-valuetext={playback.time.toFixed(1) + " of " + duration + " seconds"}
            onKeyDown={event => {
              if (!["ArrowLeft","ArrowDown","ArrowRight","ArrowUp","Home","End"].includes(event.key)) return;
              event.preventDefault(); event.stopPropagation();
              const step = duration * (event.shiftKey ? .1 : .01);
              playback.seek(event.key === "Home" ? 0 : event.key === "End" ? duration :
                playback.time + (event.key === "ArrowLeft" || event.key === "ArrowDown" ? -step : step));
            }} onChange={event => playback.seek(event.currentTarget.valueAsNumber)} />
          <span aria-hidden="true">{playback.time.toFixed(1)} / {duration} s</span>
        </label>}
      </div>}
      {block.handles && <div className="artifact-illustration__handles">
        {block.handles.map((handle, i) => {
          const value = positions[i] ?? handle.initial ?? 0;
          const reading = handleValueText(handle, value);
          return <div key={i} className="artifact-illustration__handle" style={{"--handle-color":handleColor(block,handle)} as CSSProperties}>
            <label><span>{handle.label}</span><span className="artifact-illustration__value" aria-hidden="true">{reading}</span>
              <input type="range" min="0" max="1" step=".01" value={value} aria-label={handle.label}
                aria-describedby={controlId + "-" + i} aria-valuetext={reading} onChange={event => moveHandle(i, Number(event.currentTarget.value))} /></label>
            <div className="artifact-illustration__ends" id={controlId + "-" + i}><span>{handle.ends[0]}</span><span>{handle.ends[1]}</span></div>
          </div>;
        })}
      </div>}
      <div className="artifact-illustration__parts" role="group" aria-label="Explore parts" ref={group}>
        {activeParts.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === part?.id}
            aria-controls={detailId}
            onClick={() => toggle(p.id)}
            onKeyDown={(event) => stepPart(event, i)}
          >
            <span aria-hidden="true">{numbered.indexOf(p) + 1}</span>
            {p.name}
          </button>
        ))}
      </div>
      <div id={detailId} aria-live="polite" className="artifact-illustration__detail">
        {part ? (
          <>
            <strong>{part.name}</strong>
            <p>{part.about}</p>
            <details>
              <summary>Source passage</summary>
              <blockquote>
                {block.passage.slice(0, start)}
                <mark>{quote}</mark>
                {block.passage.slice(start + (quote?.length ?? 0))}
              </blockquote>
            </details>
            {onAskPart && (
              <button
                className="visual-artifact__minor-button"
                type="button"
                onClick={() => onAskPart(`Explain ${part.name} in this passage.\n\n${block.passage}`)}
              >
                Ask about this part
              </button>
            )}
          </>
        ) : block.handles || block.animation ? <details><summary>Source for the movement</summary>
          {block.handles?.map((h,i) => <p key={i}><strong>{h.label}</strong> · <q>{h.quote}</q></p>)}
          {block.animation && <p><strong>{block.animation.label}</strong> · <q>{block.animation.quote}</q></p>}
        </details> : <p>Choose a numbered part to explore it.</p>}
      </div>
      {block.states && (
        <div className="artifact-illustration__stages">
          {block.states.items.length > 5 ? (
            <label>
              {block.states.label} <strong>{activeStage?.label}</strong>
              <input
                type="range"
                min={0}
                max={block.states.items.length - 1}
                step={1}
                value={stage}
                aria-valuetext={activeStage?.label}
                aria-label={block.states.label}
                onChange={(event) => setStage(Number(event.target.value))}
              />
            </label>
          ) : (
            <div role="group" aria-label={block.states.label}>
              {block.states.items.map((item, i) => (
                <button type="button" key={i} aria-pressed={i === stage} onClick={() => setStage(i)}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
          <p className="visual-artifact__caption" aria-live="polite">
            {activeStage?.caption}
          </p>
        </div>
      )}
      <footer className="artifact-illustration__export">
        <button
          type="button"
          className="visual-artifact__minor-button"
          onClick={async () => {
            const figure = container.current?.querySelector<SVGSVGElement>(".artifact-illustration__figure");
            if (!figure) return;
            setSaveError("");
            const fileTitle = [title || numbered.map((p) => p.name).join(", "), activeStage?.label]
              .filter(Boolean)
              .join(" — ");
            try {
              await saveIllustrationSvg(figure, fileTitle);
            } catch (error) {
              setSaveError(error instanceof Error ? error.message : "Orion could not save this SVG.");
            }
          }}
        >
          Save SVG
        </button>
        {saveError && <p role="alert">{saveError}</p>}
      </footer>
    </div>
  );
}

/** A script-free illustration, including every stage and quoted part, for print
 * and readers without the interactive HTML viewer. */
export function ArtifactIllustrationSnapshot({ block }: { block: ArtifactIllustration }) {
  return (
    <div className="artifact-illustration__snapshot">
      {block.handles || block.animation ? (
        illustrationPoses(block).map((pose, i) => <figure key={i}>
          <ArtifactIllustrationDiagram block={block} stage={pose.stage} positions={pose.positions} time={pose.time} />
          <figcaption><strong>{pose.label}</strong>{block.states?.items[pose.stage] && " · " + block.states.items[pose.stage].caption}</figcaption>
        </figure>)
      ) : block.states ? (
        block.states.items.map((stage, i) => (
          <figure key={i}>
            <ArtifactIllustrationDiagram block={block} stage={i} />
            <figcaption>
              <strong>{stage.label}</strong> · {stage.caption}
            </figcaption>
          </figure>
        ))
      ) : (
        <ArtifactIllustrationDiagram block={block} stage={0} />
      )}
      {block.handles?.map((handle, i) => <p key={i}><strong>{handle.label}</strong> · {handle.ends.join(" → ")}. <q>{handle.quote}</q></p>)}
      {block.animation && <p><strong>{block.animation.label}</strong> · <q>{block.animation.quote}</q></p>}
      <ol>
        {block.parts
          .filter((p) => p.selectable)
          .map((p) => (
            <li key={p.id}>
              <strong>{p.name}</strong> · {p.about} <q>{p.quote}</q>
            </li>
          ))}
      </ol>
    </div>
  );
}
