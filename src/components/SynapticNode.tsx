import React, { useCallback, useRef } from "react";
import { GraphNode } from "../types";
import { VisualFormattingSettingsModel } from "../settings";

// Category palette — cycles if there are more than 8 categories
const CATEGORY_PALETTE = [
  "#6C63FF", "#43B89C", "#F5A623", "#E55A4E",
  "#4ECDC4", "#FFE66D", "#A8E6CF", "#FF6584",
];

// Stable map so colors don't shift between renders
const categoryColorCache = new Map<string, string>();
let categoryCounter = 0;

function getCategoryColor(category: string): string {
  if (!categoryColorCache.has(category)) {
    categoryColorCache.set(category, CATEGORY_PALETTE[categoryCounter++ % CATEGORY_PALETTE.length]);
  }
  return categoryColorCache.get(category)!;
}

interface Props {
  node: GraphNode;
  settings: VisualFormattingSettingsModel;
  radius: number;
  glowFilterId: string;
  maxValue: number;
  onDragStart?: (node: GraphNode, e: React.MouseEvent | React.PointerEvent) => void;
}

export const SynapticNode: React.FC<Props> = ({
  node, settings, radius, glowFilterId, maxValue, onDragStart
}) => {
  const x = node.x ?? 0;
  const y = node.y ?? 0;
  const s = settings;

  const isFiring = maxValue > 0 && node.totalValue >= maxValue * 0.6;

  // Resolve fill color: category → firing → active
  const fillColor = node.category
    ? getCategoryColor(node.category)
    : isFiring
      ? (s.nodeColors.firingColor.value?.value  ?? "#ff6b35")
      : (s.nodeColors.activeColor.value?.value  ?? "#00d4ff");

  const strokeColor  = s.nodeColors.activeColor.value?.value ?? "#00d4ff";
  const labelColor   = s.labelStyle.fontColor.value?.value   ?? "#e0e0e0";
  const fontSize     = s.labelStyle.fontSize.value            ?? 11;
  const fontFamily   = s.labelStyle.fontFamily.value          ?? "Segoe UI, sans-serif";
  const showLabels   = s.labelStyle.showLabels.value          ?? true;
  const pulseColor   = s.pulseEffect.pulseColor.value?.value  ?? "#ffffff";

  const speed        = Math.max(1, Math.min(10, s.pulseEffect.animationSpeed.value ?? 5));
  const pulseDur     = (3.5 - (speed - 1) / 9 * 3.1).toFixed(2) + "s";

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDragStart?.(node, e);
  }, [node, onDragStart]);

  return (
    <g
      className={`sf-node ${isFiring ? "sf-node--firing" : "sf-node--idle"}`}
      transform={`translate(${x},${y})`}
      onMouseDown={handleMouseDown}
      style={{ cursor: "grab" }}
    >
      {/* Animated pulse ring */}
      <circle
        className="sf-node__pulse-ring"
        r={radius + 6}
        fill="none"
        stroke={pulseColor}
        strokeWidth={1.5}
        style={{ animationDuration: pulseDur }}
      />

      {/* Glow backdrop (blurred copy rendered by SVG filter) */}
      <circle
        r={radius}
        fill={fillColor}
        filter={`url(#${glowFilterId})`}
        opacity={0.4}
      />

      {/* Main body */}
      <circle
        r={radius}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={2}
      />

      {/* Value label inside large nodes */}
      {radius >= 18 && (
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={Math.min(radius * 0.6, 14)}
          fontFamily={fontFamily}
          fill="#ffffff"
          fontWeight="bold"
          style={{ pointerEvents: "none" }}
        >
          {node.totalValue > 999
            ? (node.totalValue / 1000).toFixed(1) + "k"
            : node.totalValue}
        </text>
      )}

      {/* Node name label below */}
      {showLabels && (
        <text
          className="sf-node__label"
          textAnchor="middle"
          y={radius + fontSize + 4}
          fontSize={fontSize}
          fontFamily={fontFamily}
          fill={labelColor}
        >
          {node.id}
        </text>
      )}
    </g>
  );
};
