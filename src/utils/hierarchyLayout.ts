import { GraphNode, GraphEdge } from "../types";

export type HierarchyDirection = "TB" | "LR";

export function computeHierarchicalLayout(
  nodes: GraphNode[],
  edges: GraphEdge[],
  width: number,
  height: number,
  direction: HierarchyDirection
): void {
  if (!nodes.length) return;

  // Build outgoing adjacency and in-degree count
  const outgoing     = new Map<string, string[]>();
  const inDegree     = new Map<string, number>();
  const nodeById     = new Map<string, GraphNode>();

  nodes.forEach(n => {
    outgoing.set(n.id, []);
    inDegree.set(n.id, 0);
    nodeById.set(n.id, n);
  });

  edges.forEach(e => {
    const srcId = (e.source as GraphNode).id;
    const tgtId = (e.target as GraphNode).id;
    outgoing.get(srcId)?.push(tgtId);
    inDegree.set(tgtId, (inDegree.get(tgtId) ?? 0) + 1);
  });

  // BFS layer assignment from root nodes (in-degree 0)
  const layers = new Map<string, number>();
  const queue: string[] = [];

  nodes.forEach(n => {
    if ((inDegree.get(n.id) ?? 0) === 0) {
      layers.set(n.id, 0);
      queue.push(n.id);
    }
  });

  // Fallback: if graph has cycles, start BFS from all nodes
  if (queue.length === 0 && nodes.length) {
    layers.set(nodes[0].id, 0);
    queue.push(nodes[0].id);
  }

  while (queue.length) {
    const cur      = queue.shift()!;
    const curLayer = layers.get(cur) ?? 0;
    (outgoing.get(cur) ?? []).forEach(nextId => {
      const next = layers.get(nextId);
      if (next === undefined || next < curLayer + 1) {
        layers.set(nextId, curLayer + 1);
        queue.push(nextId);
      }
    });
  }

  // Assign any unreached nodes to layer 0
  nodes.forEach(n => {
    if (!layers.has(n.id)) layers.set(n.id, 0);
  });

  // Group nodes by layer
  const layerGroups = new Map<number, string[]>();
  nodes.forEach(n => {
    const l = layers.get(n.id)!;
    if (!layerGroups.has(l)) layerGroups.set(l, []);
    layerGroups.get(l)!.push(n.id);
  });

  const numLayers = Math.max(...Array.from(layerGroups.keys())) + 1;
  const pad       = 80;

  layerGroups.forEach((layerNodes, layerIdx) => {
    const count = layerNodes.length;
    layerNodes.forEach((id, posIdx) => {
      const node = nodeById.get(id)!;
      if (direction === "TB") {
        node.x  = pad + (posIdx + 0.5) * (width  - 2 * pad) / count;
        node.y  = pad + (layerIdx + 0.5) * (height - 2 * pad) / numLayers;
      } else {
        node.x  = pad + (layerIdx + 0.5) * (width  - 2 * pad) / numLayers;
        node.y  = pad + (posIdx  + 0.5) * (height - 2 * pad) / count;
      }
      // Pin hierarchical nodes so D3 doesn't move them
      node.fx = node.x;
      node.fy = node.y;
    });
  });
}
