import powerbi from "powerbi-visuals-api";
import { GraphData, GraphNode, GraphEdge } from "../types";

export function transformDataView(dataView: powerbi.DataView | undefined): GraphData {
  const empty: GraphData = { nodes: [], edges: [], maxValue: 0, minValue: 0 };
  if (!dataView?.table?.rows?.length) return empty;

  const table   = dataView.table;
  const columns = table.columns;

  // Map role names → column index
  const colIndex: Record<string, number> = {};
  columns.forEach((col, i) => {
    const roles = col.roles as Record<string, boolean> | undefined;
    if (roles) {
      Object.keys(roles).forEach(role => {
        if (roles[role]) colIndex[role] = i;
      });
    }
  });

  const sourceIdx   = colIndex["source"];
  const targetIdx   = colIndex["target"];
  const valueIdx    = colIndex["value"];
  const categoryIdx = colIndex["nodeCategory"];

  if (sourceIdx === undefined || targetIdx === undefined) return empty;

  const nodeMap = new Map<string, GraphNode>();
  const edgeMap = new Map<string, GraphEdge>();

  const getOrCreate = (id: string, category?: string): GraphNode => {
    if (!nodeMap.has(id)) {
      nodeMap.set(id, { id, category, totalValue: 0 });
    }
    return nodeMap.get(id)!;
  };

  for (const row of table.rows) {
    const sourceId = String(row[sourceIdx] ?? "").trim();
    const targetId = String(row[targetIdx] ?? "").trim();
    if (!sourceId || !targetId) continue;

    const value    = valueIdx    !== undefined ? Number(row[valueIdx]    ?? 0) : 1;
    const category = categoryIdx !== undefined ? String(row[categoryIdx] ?? "") : undefined;

    const src = getOrCreate(sourceId, category);
    const tgt = getOrCreate(targetId, category);
    src.totalValue += value;
    tgt.totalValue += value;

    const edgeId = `${sourceId}__${targetId}`;
    if (edgeMap.has(edgeId)) {
      edgeMap.get(edgeId)!.value += value;
    } else {
      edgeMap.set(edgeId, { id: edgeId, source: src, target: tgt, value });
    }
  }

  const edges    = Array.from(edgeMap.values());
  const values   = edges.map(e => e.value);
  const maxValue = values.length ? Math.max(...values) : 0;
  const minValue = values.length ? Math.min(...values) : 0;

  return { nodes: Array.from(nodeMap.values()), edges, maxValue, minValue };
}
