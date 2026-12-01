"use client";

import { ReactFlow, Controls, Background, MiniMap, ReactFlowProvider, BackgroundVariant, type Node, type Edge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import type { ChurchTreeNodeData } from "../types";
import { ChurchTreeNode } from "./church-tree-node";
import { ChurchTreeStatsCards } from "./tree/ChurchTreeStatsCards";
import { ChurchTreeTopPanel } from "./tree/ChurchTreeTopPanel";
import { ChurchTreeSearchDrawer } from "./tree/ChurchTreeSearchDrawer";
import { ChurchTreeDetailSheet } from "./tree/ChurchTreeDetailSheet";
import { useChurchTreeCanvas } from "./tree/useChurchTreeCanvas";

const nodeTypes = {
  default: ChurchTreeNode,
  input: ChurchTreeNode,
  output: ChurchTreeNode,
  churchNode: ChurchTreeNode,
};

function ChurchTreeCanvas() {
  const { t } = useTranslation();
  const c = useChurchTreeCanvas();

  if (c.isLoading) {
    return (
      <div className="space-y-4 p-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
        <Skeleton className="h-[600px] w-full rounded-2xl" />
      </div>
    );
  }

  if (c.isError) {
    return (
      <Card className="p-8 text-center space-y-4 max-w-md mx-auto my-12">
        <p className="text-destructive font-medium">{t("churches.tree.error_loading")}</p>
        <Button onClick={() => c.refetch()}>{t("churches.tree.retry")}</Button>
      </Card>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] gap-4">
      <ChurchTreeStatsCards stats={c.stats} />
      <div className="relative flex-1 rounded-2xl border bg-card/60 backdrop-blur-sm overflow-hidden shadow-inner">
        <ReactFlow<Node<ChurchTreeNodeData>, Edge>
          nodes={c.nodes}
          edges={c.edges}
          onNodesChange={c.onNodesChange}
          onEdgesChange={c.onEdgesChange}
          onNodeClick={c.handleNodeClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.1}
          maxZoom={2}
          defaultEdgeOptions={{ type: "smoothstep", animated: true }}
          className="bg-dot-grid"
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
          <Controls position="bottom-right" className="bg-background border shadow-md rounded-lg overflow-hidden" />
          <MiniMap position="bottom-left" className="bg-background border shadow-md rounded-lg overflow-hidden hidden md:block" zoomable pannable />
          <ChurchTreeTopPanel
            searchQuery={c.searchQuery}
            onSearchQueryChange={c.setSearchQuery}
            selectedType={c.selectedType}
            onSelectedTypeChange={c.setSelectedType}
            selectedDistrict={c.selectedDistrict}
            onSelectedDistrictChange={c.setSelectedDistrict}
            districts={c.stats.districts}
            layoutDir={c.layoutDir}
            onLayoutDirChange={c.setLayoutDir}
            onFitView={c.fitView}
          />
        </ReactFlow>
        <ChurchTreeSearchDrawer searchQuery={c.searchQuery} nodes={c.nodes} onSelectNode={c.handleSelectSearchResult} />
      </div>
      <ChurchTreeDetailSheet church={c.selectedChurch} onClose={() => c.setSelectedChurch(null)} />
    </div>
  );
}

export default function ChurchTreeContent() {
  return (
    <ReactFlowProvider>
      <ChurchTreeCanvas />
    </ReactFlowProvider>
  );
}
