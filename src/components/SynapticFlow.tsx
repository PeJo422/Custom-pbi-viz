import React, { useEffect, useRef, useReducer, useCallback } from "react";
import * as d3 from "d3";
import { SynapticFlowProps, GraphNode, GraphEdge } from "../types";
import { computeHierarchicalLayout } from "../utils/hierarchyLayout";
import { SynapticNode } from "./SynapticNode";
import { SynapticEdge } from "./SynapticEdge";

export const SynapticFlow: React.FC<SynapticFlowProps> = ({ data, settings, viewport }) => {
  const { width, height } = viewport;
  const s = settings;

  // Increment this to force a React re-render from D3 tick callbacks
  const [tickCount, forceUpdate] = useReducer((x: number) => x + 1, 0);
  const simulationRef = useRef<d3.Simulation<GraphNode, GraphEdge> | null>(null);

  const layoutType = (s.layout.layoutType.value?.value as string) ?? "force";
  const hierarchyDir = (s.layout.hierarchyDirection.value?.value as "TB" | "LR") ?? "TB";

  // Value → node radius scale
  const nodeRadiusScale = d3.scaleLinear()
    .domain([0, data.maxValue || 1])
    .range([s.nodeSize.minRadius.value ?? 8, s.nodeSize.maxRadius.value ?? 40])
    .clamp(true);

  // Value → edge thickness scale
  const edgeThicknessScale = d3.scaleLinear()
    .domain([data.minValue, data.maxValue || 1])
    .range([s.edgeStyle.minThickness.value ?? 1, s.edgeStyle.maxThickness.value ?? 8])
    .clamp(true);

  useEffect(() => {
    if (!data.nodes.length) return;

    // Stop and discard previous simulation
    simulationRef.current?.stop();
    simulationRef.current = null;

    // Clear any pinned positions from previous hierarchical runs
    data.nodes.forEach(n => {
      n.fx = null;
      n.fy = null;
    });

    if (layoutType === "hierarchical") {
      computeHierarchicalLayout(data.nodes, data.edges, width, height, hierarchyDir);
      forceUpdate();
      return;
    }

    // Force-directed layout
    const sim = d3.forceSimulation<GraphNode>(data.nodes)
      .force(
        "link",
        d3.forceLink<GraphNode, GraphEdge>(data.edges)
          .id(d => d.id)
          .distance(s.layout.linkDistance.value ?? 100)
      )
      .force(
        "charge",
        d3.forceManyBody<GraphNode>().strength(s.layout.chargeStrength.value ?? -300)
      )
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force(
        "collision",
        d3.forceCollide<GraphNode>()
          .radius(d => nodeRadiusScale(d.totalValue) + 8)
      )
      .on("tick", () => forceUpdate());

    // Pre-warm for a stable initial layout before the first paint
    sim.tick(80);
    forceUpdate();

    simulationRef.current = sim;

    return () => {
      sim.stop();
    };
  }, [
    // Rebuild simulation when these change
    data.nodes,
    data.edges,
    layoutType,
    hierarchyDir,
    width,
    height,
    s.layout.linkDistance.value,
    s.layout.chargeStrength.value,
  ]);

  // Drag handling — pin node during drag, release after
  const handleDragStart = useCallback((node: GraphNode, e: React.MouseEvent | React.PointerEvent) => {
    if (layoutType !== "force") return;
    const sim = simulationRef.current;
    if (!sim) return;

    const svg = (e.currentTarget as Element).closest("svg") as SVGSVGElement | null;
    if (!svg) return;

    sim.alphaTarget(0.3).restart();

    const onMove = (ev: PointerEvent) => {
      const rect = svg.getBoundingClientRect();
      node.fx = ev.clientX - rect.left;
      node.fy = ev.clientY - rect.top;
    };
    const onUp = () => {
      node.fx = null;
      node.fy = null;
      sim.alphaTarget(0);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup",   onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup",   onUp);
  }, [layoutType]);

  const bgColor      = s.background.backgroundColor.value?.value ?? "#0d0d1a";
  const glowStdDev   = (s.pulseEffect.glowIntensity.value ?? 8) / 2;
  const glowFilterId = "sf-glow";

  if (!data.nodes.length) {
    return (
      <svg width={width} height={height} style={{ background: bgColor, display: "block" }}>
        <text
          x={width / 2}
          y={height / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#555"
          fontSize={14}
          fontFamily="Segoe UI, sans-serif"
        >
          Add Source and Target fields to visualize the synaptic network.
        </text>
      </svg>
    );
  }

  return (
    <svg
      width={width}
      height={height}
      style={{ background: bgColor, display: "block" }}
    >
      <defs>
        {/* Bloom / glow filter applied to node backdrops */}
        <filter id={glowFilterId} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation={glowStdDev} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Directional arrow marker for edges */}
        <marker
          id="sf-arrow"
          markerWidth={8}
          markerHeight={8}
          refX={8}
          refY={4}
          orient="auto"
        >
          <polygon
            points="0 0, 8 4, 0 8"
            fill={s.edgeStyle.edgeColor.value?.value ?? "#4a4a8a"}
            opacity={s.edgeStyle.edgeOpacity.value ?? 0.6}
          />
        </marker>
      </defs>

      {/* Edges — rendered below nodes */}
      <g>
        {data.edges.map(edge => (
          <SynapticEdge
            key={edge.id}
            edge={edge}
            settings={s}
            thickness={edgeThicknessScale(edge.value)}
          />
        ))}
      </g>

      {/* Nodes — rendered on top */}
      <g>
        {data.nodes.map(node => (
          <SynapticNode
            key={node.id}
            node={node}
            settings={s}
            radius={nodeRadiusScale(node.totalValue)}
            glowFilterId={glowFilterId}
            maxValue={data.maxValue}
            onDragStart={handleDragStart}
          />
        ))}
      </g>

      {/* Suppress unused-variable lint on tickCount — it drives re-renders */}
      <g data-tick={tickCount} style={{ display: "none" }} />
    </svg>
  );
};
