import { VisualFormattingSettingsModel } from "./settings";

export interface GraphNode {
  id: string;
  category?: string;
  totalValue: number;
  // D3 force simulation mutates these in place
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphEdge {
  id: string;
  source: GraphNode;
  target: GraphNode;
  value: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  maxValue: number;
  minValue: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface SynapticFlowProps {
  data: GraphData;
  settings: VisualFormattingSettingsModel;
  viewport: Viewport;
}
