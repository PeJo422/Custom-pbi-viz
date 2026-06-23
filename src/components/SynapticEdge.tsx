import React from "react";
import { GraphEdge, GraphNode } from "../types";
import { VisualFormattingSettingsModel } from "../settings";

interface Props {
  edge: GraphEdge;
  settings: VisualFormattingSettingsModel;
  thickness: number;
}

export const SynapticEdge: React.FC<Props> = ({ edge, settings, thickness }) => {
  const s      = settings;
  const source = edge.source as GraphNode;
  const target = edge.target as GraphNode;

  const x1 = source.x ?? 0;
  const y1 = source.y ?? 0;
  const x2 = target.x ?? 0;
  const y2 = target.y ?? 0;

  // Skip degenerate edges (nodes not yet positioned)
  if (x1 === 0 && y1 === 0 && x2 === 0 && y2 === 0) return null;

  // Quadratic bezier – arc height proportional to edge length for organic feel
  const dx  = x2 - x1;
  const dy  = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  // Perpendicular offset for the control point
  const arcH = Math.min(len * 0.25, 60);
  const mx  = (x1 + x2) / 2 - (dy / len) * arcH;
  const my  = (y1 + y2) / 2 + (dx / len) * arcH;

  const pathD  = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
  const safeId = `sf-path-${edge.id.replace(/[^a-zA-Z0-9]/g, "_")}`;

  const edgeColor     = s.edgeStyle.edgeColor.value?.value     ?? "#4a4a8a";
  const pulseColor    = s.pulseEffect.pulseColor.value?.value  ?? "#ffffff";
  const opacity       = s.edgeStyle.edgeOpacity.value          ?? 0.6;
  const particleCount = Math.max(0, Math.min(10, Math.round(s.pulseEffect.particleCount.value ?? 3)));

  // Map animationSpeed 1–10 → duration 3.5s–0.4s
  const speed    = Math.max(1, Math.min(10, s.pulseEffect.animationSpeed.value ?? 5));
  const duration = (3.5 - (speed - 1) / 9 * 3.1).toFixed(2);

  const particleRadius = Math.max(2, thickness * 0.55);

  return (
    <g className="sf-edge">
      <defs>
        {/* Hidden path that animateMotion references */}
        <path id={safeId} d={pathD} />
      </defs>

      {/* Visible synapse line */}
      <path
        d={pathD}
        stroke={edgeColor}
        strokeWidth={thickness}
        strokeOpacity={opacity}
        fill="none"
        markerEnd="url(#sf-arrow)"
      />

      {/* Travelling pulse particles */}
      {Array.from({ length: particleCount }, (_, i) => {
        const begin = (-(i / particleCount) * Number(duration)).toFixed(2) + "s";
        return (
          <circle
            key={i}
            r={particleRadius}
            fill={pulseColor}
            opacity={0.9}
          >
            <animateMotion
              dur={`${duration}s`}
              begin={begin}
              repeatCount="indefinite"
            >
              <mpath xlinkHref={`#${safeId}`} />
            </animateMotion>
          </circle>
        );
      })}
    </g>
  );
};
