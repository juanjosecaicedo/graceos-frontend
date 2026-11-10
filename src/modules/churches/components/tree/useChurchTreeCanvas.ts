import { useCallback, useEffect, useMemo, useState } from "react";
import { Position, useEdgesState, useNodesState, useReactFlow, type Edge, type Node } from "@xyflow/react";
import { useChurchTree } from "../../hooks/useChurchesQueries";
import type { ChurchFlowNode, ChurchFlowEdge, ChurchTreeNodeData } from "../../types";
import { getLayoutedNodes, type LayoutDirection } from "./treeLayoutUtils";

export function useChurchTreeCanvas() {
  const { data: treeResponse, isLoading, isError, refetch } = useChurchTree();
  const { fitView, setCenter } = useReactFlow();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<ChurchTreeNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [layoutDir, setLayoutDir] = useState<LayoutDirection>("LR");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [selectedChurch, setSelectedChurch] = useState<ChurchTreeNodeData | null>(null);

  const rawNodes: Node<ChurchTreeNodeData>[] = useMemo(() => {
    if (!treeResponse?.data?.nodes) return [];
    return treeResponse.data.nodes.map((n: ChurchFlowNode) => ({
      id: String(n.id), type: n.type || "default", position: n.position || { x: 0, y: 0 },
      sourcePosition: (n.sourcePosition as Position) || Position.Right,
      targetPosition: (n.targetPosition as Position) || Position.Left,
      data: n.data,
    }));
  }, [treeResponse]);

  const rawEdges = useMemo(() => {
    if (!treeResponse?.data?.edges) return [];
    return treeResponse.data.edges.map((e: ChurchFlowEdge) => ({
      id: String(e.id), source: String(e.source), target: String(e.target),
      animated: e.animated ?? true, style: { stroke: "#3b82f6", strokeWidth: 2 },
    }));
  }, [treeResponse]);

  useEffect(() => {
    if (rawNodes.length === 0) return;
    setNodes(getLayoutedNodes(rawNodes, rawEdges, layoutDir));
    setEdges(rawEdges);
    setTimeout(() => fitView({ padding: 0.2, duration: 600 }), 100);
  }, [rawNodes, rawEdges, layoutDir, setNodes, setEdges, fitView]);

  const stats = useMemo(() => {
    let mainChurches = 0, childChurches = 0, missionFields = 0, totalMembers = 0;
    const districtMap = new Map<number, string>();
    rawNodes.forEach((node) => {
      const d = node.data;
      if (d.type === "church") mainChurches++;
      else if (d.type === "child_church") childChurches++;
      else if (d.type === "mission_field" || d.type === "cell" || d.type === "preaching_point") missionFields++;
      totalMembers += d.total_members || 0;
      if (d.district?.id && d.district?.name) districtMap.set(d.district.id, d.district.name);
    });
    return {
      totalNodes: rawNodes.length, mainChurches, childChurches, missionFields, totalMembers,
      districts: Array.from(districtMap.entries()).map(([id, name]) => ({ id, name })),
    };
  }, [rawNodes]);

  useEffect(() => {
    setNodes((prev) => prev.map((node) => {
      const matchSearch = !searchQuery || node.data.name?.toLowerCase().includes(searchQuery.toLowerCase()) || node.data.city?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = selectedType === "all" || node.data.type === selectedType;
      const matchDistrict = selectedDistrict === "all" || String(node.data.district_id) === selectedDistrict;
      return { ...node, hidden: !(matchSearch && matchType && matchDistrict) };
    }));
  }, [searchQuery, selectedType, selectedDistrict, setNodes]);

  const handleNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedChurch(node.data as unknown as ChurchTreeNodeData);
    setCenter(node.position.x + 135, node.position.y + 60, { zoom: 1.1, duration: 500 });
  }, [setCenter]);

  const handleSelectSearchResult = (nodeId: string) => {
    const target = nodes.find((n) => n.id === nodeId);
    if (target) {
      setSelectedChurch(target.data);
      setCenter(target.position.x + 135, target.position.y + 60, { zoom: 1.2, duration: 600 });
    }
  };

  return {
    isLoading, isError, refetch, nodes, edges, onNodesChange, onEdgesChange,
    layoutDir, setLayoutDir, searchQuery, setSearchQuery, selectedType, setSelectedType,
    selectedDistrict, setSelectedDistrict, selectedChurch, setSelectedChurch,
    stats, handleNodeClick, handleSelectSearchResult, fitView: () => fitView({ padding: 0.2, duration: 500 }),
  };
}
