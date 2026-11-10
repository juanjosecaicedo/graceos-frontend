import { Position, type Node, type Edge } from "@xyflow/react";
import type { ChurchTreeNodeData } from "../../types";

export type LayoutDirection = "API" | "LR" | "TB";

export function getLayoutedNodes(nodes: Node<ChurchTreeNodeData>[], edges: Edge[], direction: LayoutDirection) {
  if (direction === "API") return nodes;

  const nodeMap = new Map<string, Node<ChurchTreeNodeData>>();
  const childrenMap = new Map<string, string[]>();
  const parentMap = new Map<string, string>();

  nodes.forEach((node) => {
    nodeMap.set(node.id, { ...node });
    childrenMap.set(node.id, []);
  });

  edges.forEach((edge) => {
    if (childrenMap.has(edge.source)) {
      childrenMap.get(edge.source)!.push(edge.target);
    }
    parentMap.set(edge.target, edge.source);
  });

  const roots = nodes.filter((n) => !parentMap.has(n.id) || n.data.parent_id === null);
  if (roots.length === 0 && nodes.length > 0) roots.push(nodes[0]);

  const isHoriz = direction === "LR";
  const xSpacing = isHoriz ? 350 : 300;
  const ySpacing = isHoriz ? 160 : 220;
  let currentRootY = 0;

  function positionBranch(nodeId: string, level: number, startY: number): number {
    const children = childrenMap.get(nodeId) || [];
    let childY = startY;

    if (children.length === 0) {
      const node = nodeMap.get(nodeId);
      if (node) {
        node.position = { x: isHoriz ? level * xSpacing : startY, y: isHoriz ? startY : level * ySpacing };
        node.sourcePosition = isHoriz ? Position.Right : Position.Bottom;
        node.targetPosition = isHoriz ? Position.Left : Position.Top;
      }
      return startY + ySpacing;
    }

    children.forEach((childId) => {
      childY = positionBranch(childId, level + 1, childY);
    });

    const node = nodeMap.get(nodeId);
    if (node) {
      const midY = (startY + (childY - ySpacing)) / 2;
      node.position = { x: isHoriz ? level * xSpacing : midY, y: isHoriz ? midY : level * ySpacing };
      node.sourcePosition = isHoriz ? Position.Right : Position.Bottom;
      node.targetPosition = isHoriz ? Position.Left : Position.Top;
    }

    return childY;
  }

  roots.forEach((root) => {
    currentRootY = positionBranch(root.id, 0, currentRootY);
  });

  return Array.from(nodeMap.values());
}
