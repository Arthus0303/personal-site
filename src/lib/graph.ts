import graphData from '../data/graph.json';

export type NodeType = 'root' | 'column' | 'post' | 'note';

export interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  slug?: string;
  description?: string;
  position?: { x: number; y: number };
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface Graph {
  version: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export const graph = graphData as Graph;

export const nodeById = (id: string): GraphNode | undefined =>
  graph.nodes.find((n) => n.id === id);

/** 某个节点的直接子节点 */
export function childrenOf(id: string): GraphNode[] {
  return graph.edges
    .filter((e) => e.source === id)
    .map((e) => nodeById(e.target))
    .filter((n): n is GraphNode => Boolean(n));
}

/** 某个节点的直接父节点 */
export function parentsOf(id: string): GraphNode[] {
  return graph.edges
    .filter((e) => e.target === id)
    .map((e) => nodeById(e.source))
    .filter((n): n is GraphNode => Boolean(n));
}

/** 入度为 0 的节点，作为目录树的起点 */
export function roots(): GraphNode[] {
  const hasParent = new Set(graph.edges.map((e) => e.target));
  const r = graph.nodes.filter((n) => !hasParent.has(n.id));
  return r.length > 0 ? r : graph.nodes.filter((n) => n.type === 'root');
}

/** 节点指向的真实内容页（没有则为 null） */
export function contentHref(node: GraphNode): string | null {
  if (!node.slug) return null;
  if (node.type === 'post') return `/posts/${node.slug}/`;
  if (node.type === 'column') return `/columns/${node.slug}/`;
  return null;
}

/** 节点自身的页面 */
export const nodeHref = (id: string): string => `/g/${id}/`;

/**
 * 从根节点出发做广度优先遍历，返回带层级的扁平列表。
 * 用于无 JS 时的目录兜底、以及后台的排序。
 */
export function flattenFromRoot(): Array<{ node: GraphNode; depth: number }> {
  const out: Array<{ node: GraphNode; depth: number }> = [];
  const seen = new Set<string>();
  const queue: Array<{ node: GraphNode; depth: number }> = roots().map((node) => ({
    node,
    depth: 0,
  }));

  while (queue.length > 0) {
    const item = queue.shift()!;
    if (seen.has(item.node.id)) continue;
    seen.add(item.node.id);
    out.push(item);
    for (const child of childrenOf(item.node.id)) {
      queue.push({ node: child, depth: item.depth + 1 });
    }
  }

  // 环路里没被遍历到的节点，补在最后
  for (const node of graph.nodes) {
    if (!seen.has(node.id)) out.push({ node, depth: 0 });
  }

  return out;
}
