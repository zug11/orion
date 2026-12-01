import { memo, type CSSProperties } from "react";
import type { DrawingPaint, DrawingShape, DrawingTone } from "../lib/artifactIllustration";

export const drawingColors: Record<DrawingTone, string> = {
  accent: "var(--va-accent, #7665ba)",
  warm: "var(--va-warm, #996a21)",
  cool: "var(--va-cool, #377960)",
  rose: "var(--rose, #ac5064)",
  neutral: "var(--text-soft, #515760)",
  ground: "var(--muted, #727980)",
};
const weight: Record<DrawingPaint, number> = {
  outline: 2.4,
  soft: 2,
  fill: 2,
  solid: 0,
  surface: 2,
  body: 1.6,
  shadow: 0,
  highlight: 0,
  bold: 5.5,
  heavy: 9,
  thin: 1.2,
  dashed: 1.6,
  dotted: 3.4,
  level: 0,
};
// Only a validated six-digit material colour enters these host-owned paint rules.
export function drawingPigmentStyle(pigment?: string): CSSProperties | undefined {
  if (!pigment) return;
  return {
    color: `color-mix(in srgb, ${pigment} 64%, var(--text, CanvasText))`,
    "--drawing-material": `color-mix(in srgb, ${pigment} 86%, var(--text, CanvasText))`,
  } as CSSProperties;
}
export const drawingBodyFill = "var(--drawing-material, color-mix(in srgb, currentColor 48%, var(--surface-1, Canvas)))";
const resetMaterial = { "--drawing-material": "initial" } as CSSProperties;
const materialFills: Partial<Record<DrawingPaint, string>> = {
  body: drawingBodyFill,
  shadow: `color-mix(in srgb, ${drawingBodyFill} 66%, #182029)`,
  highlight: `color-mix(in srgb, ${drawingBodyFill} 55%, #fffcf1)`,
  surface: "var(--surface-1, Canvas)",
};
const fillPercent: Partial<Record<DrawingPaint, number>> = { soft: 22, fill: 46, level: 50, solid: 100 };

export const DrawingShapeView = memo(function DrawingShapeView({ shape, level, penScale = 1 }: {
  shape: DrawingShape; level?: number; penScale?: number;
}) {
  const opacity = fillPercent[shape.paint];
  const width = shape.strokeWidth ?? weight[shape.paint] * penScale;
  const style = {
    color: shape.tone && drawingColors[shape.tone],
    style: shape.tone ? resetMaterial : undefined,
    stroke: width ? "currentColor" : "none",
    strokeWidth: width,
    fill: materialFills[shape.paint] ?? (opacity ? "currentColor" : "none"),
    fillOpacity: opacity ? opacity / 100 : undefined,
    strokeDasharray: shape.paint === "dashed" ? "6 5" : shape.paint === "dotted" ? "3 2.2" : undefined,
  };
  switch (shape.type) {
    case "rect": {
      const height = shape.h * (shape.paint === "level" ? (level ?? 0) : 1);
      return (
        <rect x={shape.x} y={shape.y + shape.h - height} width={shape.w} height={height} rx={shape.r} {...style} />
      );
    }
    case "circle":
      return <circle cx={shape.cx} cy={shape.cy} r={shape.r} {...style} />;
    case "ellipse":
      return <ellipse cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} {...style} />;
    case "line":
      return <line x1={shape.x1} y1={shape.y1} x2={shape.x2} y2={shape.y2} {...style} />;
    case "path":
      return <path d={shape.d} fillRule={shape.fillRule} {...style} />;
    case "polygon":
    case "polyline": {
      const points = shape.points.map((p) => p.join(",")).join(" ");
      return shape.type === "polygon" ? (
        <polygon points={points} {...style} />
      ) : (
        <polyline points={points} {...style} />
      );
    }
  }
});
