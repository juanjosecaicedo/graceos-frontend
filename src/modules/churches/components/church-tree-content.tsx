'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  Panel,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  BackgroundVariant,
  Position,
  type Node,
  type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useChurchTree } from '../hooks/useChurchesQueries'
import { ChurchTreeNodeData, ChurchFlowNode, ChurchFlowEdge } from '../types'
import { ChurchTreeNode } from './church-tree-node'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Building2,
  GitFork,
  Globe2,
  Users,
  Search,
  Maximize2,
  LayoutGrid,
  List,
  ChevronRight,
  MapPin,
  Mail,
  Calendar,
  User,
  ShieldCheck,
  Edit,
  ExternalLink,
  Plus,
} from 'lucide-react'
import { useTranslation } from '@/context/i18n-context'
import { Skeleton } from '@/components/ui/skeleton'
import { PermissionGuard } from '@/components/auth/permission-guard'
import { PERMISSIONS } from '@/lib/permissions'

const nodeTypes = {
  default: ChurchTreeNode,
  input: ChurchTreeNode,
  output: ChurchTreeNode,
  churchNode: ChurchTreeNode,
}

type LayoutDirection = 'API' | 'LR' | 'TB'

// Helper function to auto layout nodes horizontally (LR) or vertically (TB)
function getLayoutedNodes(nodes: Node<ChurchTreeNodeData>[], edges: Edge[], direction: LayoutDirection) {
  if (direction === 'API') return nodes

  const nodeMap = new Map<string, Node<ChurchTreeNodeData>>()
  const childrenMap = new Map<string, string[]>()
  const parentMap = new Map<string, string>()

  nodes.forEach((node) => {
    nodeMap.set(node.id, { ...node })
    childrenMap.set(node.id, [])
  })

  edges.forEach((edge) => {
    if (childrenMap.has(edge.source)) {
      childrenMap.get(edge.source)!.push(edge.target)
    }
    parentMap.set(edge.target, edge.source)
  })

  // Find root nodes (no parent in parentMap or parent_id is null)
  const roots = nodes.filter((n) => !parentMap.has(n.id) || n.data.parent_id === null)
  if (roots.length === 0 && nodes.length > 0) roots.push(nodes[0])

  const isHoriz = direction === 'LR'
  const xSpacing = isHoriz ? 350 : 300
  const ySpacing = isHoriz ? 160 : 220

  let currentRootY = 0

  function positionBranch(nodeId: string, level: number, startY: number): number {
    const children = childrenMap.get(nodeId) || []
    let childY = startY

    if (children.length === 0) {
      const node = nodeMap.get(nodeId)
      if (node) {
        node.position = {
          x: isHoriz ? level * xSpacing : startY,
          y: isHoriz ? startY : level * ySpacing,
        }
        node.sourcePosition = isHoriz ? Position.Right : Position.Bottom
        node.targetPosition = isHoriz ? Position.Left : Position.Top
      }
      return startY + ySpacing
    }

    children.forEach((childId) => {
      childY = positionBranch(childId, level + 1, childY)
    })

    const node = nodeMap.get(nodeId)
    if (node) {
      const midY = (startY + (childY - ySpacing)) / 2
      node.position = {
        x: isHoriz ? level * xSpacing : midY,
        y: isHoriz ? midY : level * ySpacing,
      }
      node.sourcePosition = isHoriz ? Position.Right : Position.Bottom
      node.targetPosition = isHoriz ? Position.Left : Position.Top
    }

    return childY
  }

  roots.forEach((root) => {
    currentRootY = positionBranch(root.id, 0, currentRootY)
  })

  return Array.from(nodeMap.values())
}

function ChurchTreeCanvas() {
  const { t } = useTranslation()
  const router = useRouter()
  const { data: treeResponse, isLoading, isError, refetch } = useChurchTree()
  const { fitView, setCenter } = useReactFlow()

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<ChurchTreeNodeData>>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const [layoutDir, setLayoutDir] = useState<LayoutDirection>('LR')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all')
  const [selectedChurch, setSelectedChurch] = useState<ChurchTreeNodeData | null>(null)

  // Map raw API nodes & edges to ReactFlow format
  const rawNodes: Node<ChurchTreeNodeData>[] = useMemo(() => {
    if (!treeResponse?.data?.nodes) return []
    return treeResponse.data.nodes.map((n: ChurchFlowNode) => ({
      id: String(n.id),
      type: n.type || 'default',
      position: n.position || { x: 0, y: 0 },
      sourcePosition: (n.sourcePosition as Position) || Position.Right,
      targetPosition: (n.targetPosition as Position) || Position.Left,
      data: n.data,
    }))
  }, [treeResponse])

  const rawEdges = useMemo(() => {
    if (!treeResponse?.data?.edges) return []
    return treeResponse.data.edges.map((e: ChurchFlowEdge) => ({
      id: String(e.id),
      source: String(e.source),
      target: String(e.target),
      animated: e.animated ?? true,
      style: { stroke: '#3b82f6', strokeWidth: 2 },
    }))
  }, [treeResponse])

  // Apply layout algorithm
  useEffect(() => {
    if (rawNodes.length === 0) return
    const layouted = getLayoutedNodes(rawNodes, rawEdges, layoutDir)
    setNodes(layouted)
    setEdges(rawEdges)
    setTimeout(() => {
      fitView({ padding: 0.2, duration: 600 })
    }, 100)
  }, [rawNodes, rawEdges, layoutDir, setNodes, setEdges, fitView])

  // Calculate statistics summary
  const stats = useMemo(() => {
    const totalNodes = rawNodes.length
    let mainChurches = 0
    let childChurches = 0
    let missionFields = 0
    let totalMembers = 0

    const districtMap = new Map<number, string>()

    rawNodes.forEach((node) => {
      const data = node.data
      if (data.type === 'church') mainChurches++
      else if (data.type === 'child_church') childChurches++
      else if (data.type === 'mission_field' || data.type === 'cell' || data.type === 'preaching_point') missionFields++
      totalMembers += data.total_members || 0
      if (data.district?.id && data.district?.name) {
        districtMap.set(data.district.id, data.district.name)
      }
    })

    return {
      totalNodes,
      mainChurches,
      childChurches,
      missionFields,
      totalMembers,
      districts: Array.from(districtMap.entries()).map(([id, name]) => ({ id, name })),
    }
  }, [rawNodes])

  // Filter nodes based on search & selects
  useEffect(() => {
    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        const matchesSearch =
          !searchQuery ||
          node.data.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          node.data.city?.toLowerCase().includes(searchQuery.toLowerCase())

        const matchesType = selectedType === 'all' || node.data.type === selectedType
        const matchesDistrict =
          selectedDistrict === 'all' || String(node.data.district_id) === selectedDistrict

        const hidden = !(matchesSearch && matchesType && matchesDistrict)
        return {
          ...node,
          hidden,
        }
      })
    )
  }, [searchQuery, selectedType, selectedDistrict, setNodes])

  // Center node when clicked or searched
  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const churchData = node.data as unknown as ChurchTreeNodeData
      setSelectedChurch(churchData)
      setCenter(node.position.x + 135, node.position.y + 60, { zoom: 1.1, duration: 500 })
    },
    [setCenter]
  )

  const handleSelectSearchResult = (nodeId: string) => {
    const targetNode = nodes.find((n) => n.id === nodeId)
    if (targetNode) {
      setSelectedChurch(targetNode.data)
      setCenter(targetNode.position.x + 135, targetNode.position.y + 60, { zoom: 1.2, duration: 600 })
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-[600px] w-full rounded-2xl" />
      </div>
    )
  }

  if (isError) {
    return (
      <Card className="p-8 text-center space-y-4 max-w-md mx-auto my-12">
        <p className="text-destructive font-medium">{t('churches.tree.error_loading')}</p>
        <Button onClick={() => refetch()}>{t('churches.tree.retry')}</Button>
      </Card>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] gap-4">
      {/* Top Statistics Cards Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <Card className="p-3.5 flex items-center gap-3 bg-card hover:bg-muted/30 transition-colors">
          <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('churches.tree.stats.total_nodes')}</p>
            <p className="text-xl font-bold">{stats.totalNodes}</p>
          </div>
        </Card>

        <Card className="p-3.5 flex items-center gap-3 bg-card hover:bg-muted/30 transition-colors">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('churches.tree.stats.churches')}</p>
            <p className="text-xl font-bold">{stats.mainChurches}</p>
          </div>
        </Card>

        <Card className="p-3.5 flex items-center gap-3 bg-card hover:bg-muted/30 transition-colors">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <GitFork className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('churches.tree.stats.child_churches')}</p>
            <p className="text-xl font-bold">{stats.childChurches}</p>
          </div>
        </Card>

        <Card className="p-3.5 flex items-center gap-3 bg-card hover:bg-muted/30 transition-colors">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <Globe2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('churches.tree.stats.mission_fields')}</p>
            <p className="text-xl font-bold">{stats.missionFields}</p>
          </div>
        </Card>

        <Card className="p-3.5 flex items-center gap-3 bg-card hover:bg-muted/30 transition-colors col-span-2 sm:col-span-1">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t('churches.tree.stats.total_members')}</p>
            <p className="text-xl font-bold">{stats.totalMembers}</p>
          </div>
        </Card>
      </div>

      {/* Main Canvas Area */}
      <div className="relative flex-1 rounded-2xl border bg-card/60 backdrop-blur-sm overflow-hidden shadow-inner">
        <ReactFlow<Node<ChurchTreeNodeData>, Edge>
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.1}
          maxZoom={2}
          defaultEdgeOptions={{ type: 'smoothstep', animated: true }}
          className="bg-dot-grid"
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
          <Controls position="bottom-right" className="bg-background border shadow-md rounded-lg overflow-hidden" />
          <MiniMap
            position="bottom-left"
            className="bg-background border shadow-md rounded-lg overflow-hidden hidden md:block"
            zoomable
            pannable
          />

          {/* Top Panel Controls */}
          <Panel position="top-left" className="m-3 flex flex-wrap items-center gap-2 max-w-full">
            {/* Navigation back to list */}
            <Button variant="outline" size="sm" asChild className="bg-background/90 backdrop-blur shadow-sm">
              <Link href="/churches">
                <List className="h-4 w-4 mr-1.5" />
                {t('churches.tree.btn_view_list')}
              </Link>
            </Button>

            <PermissionGuard permissions={[PERMISSIONS.CHURCHES.CREATE]}>
              <Button size="sm" asChild className="shadow-sm">
                <Link href="/churches/create">
                  <Plus className="h-4 w-4 mr-1.5" />
                  {t('churches.form.btn_new')}
                </Link>
              </Button>
            </PermissionGuard>

            {/* Search Input */}
            <div className="relative min-w-[220px] sm:min-w-[280px]">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('churches.tree.search_placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-9 text-xs bg-background/90 backdrop-blur shadow-sm"
              />
            </div>

            {/* Type Filter */}
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="h-9 w-[150px] text-xs bg-background/90 backdrop-blur shadow-sm">
                <SelectValue placeholder={t('churches.tree.filter_type')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('churches.filters.type_all')}</SelectItem>
                <SelectItem value="church">{t('churches.types.church')}</SelectItem>
                <SelectItem value="child_church">{t('churches.types.child_church')}</SelectItem>
                <SelectItem value="cell">{t('churches.types.cell')}</SelectItem>
                <SelectItem value="preaching_point">{t('churches.types.preaching_point')}</SelectItem>
                <SelectItem value="mission_field">{t('churches.types.mission_field')}</SelectItem>
              </SelectContent>
            </Select>

            {stats.districts.length > 0 && (
              <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
                <SelectTrigger className="h-9 w-[150px] text-xs bg-background/90 backdrop-blur shadow-sm">
                  <SelectValue placeholder={t('churches.tree.filter_district')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('churches.tree.filter_district')}</SelectItem>
                  {stats.districts.map((d) => (
                    <SelectItem key={d.id} value={String(d.id)}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* Layout Direction Selector */}
            <Select value={layoutDir} onValueChange={(val) => setLayoutDir(val as LayoutDirection)}>
              <SelectTrigger className="h-9 w-[160px] text-xs bg-background/90 backdrop-blur shadow-sm">
                <LayoutGrid className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="LR">{t('churches.tree.layout.lr')}</SelectItem>
                <SelectItem value="TB">{t('churches.tree.layout.tb')}</SelectItem>
                <SelectItem value="API">{t('churches.tree.layout.api')}</SelectItem>
              </SelectContent>
            </Select>

            {/* Reset / FitView button */}
            <Button
              variant="outline"
              size="icon-sm"
              className="h-9 w-9 bg-background/90 backdrop-blur shadow-sm"
              onClick={() => fitView({ padding: 0.2, duration: 500 })}
              title={t('churches.tree.fit_view')}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </Panel>
        </ReactFlow>

        {/* Search Results Drawer / Dropdown if search matches */}
        {searchQuery && (
          <div className="absolute top-16 left-3 z-10 max-h-60 w-80 overflow-y-auto rounded-xl border bg-background/95 p-2 shadow-xl backdrop-blur">
            <p className="px-2 py-1 text-[11px] font-semibold text-muted-foreground">{t('churches.tree.search_results')}</p>
            {nodes.filter((n) => !n.hidden).length === 0 ? (
              <p className="px-2 py-3 text-xs text-muted-foreground text-center">{t('churches.tree.no_results')}</p>
            ) : (
              nodes
                .filter((n) => !n.hidden)
                .slice(0, 8)
                .map((n) => (
                  <button
                    key={n.id}
                    onClick={() => handleSelectSearchResult(n.id)}
                    className="w-full text-left p-2 rounded-lg hover:bg-muted transition-colors flex items-center justify-between text-xs"
                  >
                    <div className="truncate">
                      <p className="font-medium truncate">{n.data.name}</p>
                      <p className="text-[10px] text-muted-foreground">{n.data.city || t('churches.tree.no_city')}</p>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  </button>
                ))
            )}
          </div>
        )}
      </div>

      {/* Side Sheet Drawer for Selected Church Details */}
      <Sheet open={!!selectedChurch} onOpenChange={(open) => !open && setSelectedChurch(null)}>
        <SheetContent className="sm:max-w-md space-y-6 overflow-y-auto">
          {selectedChurch && (
            <>
              {/* Header Banner */}
              <div className="space-y-3 pt-2">
                <div
                  className="h-2 w-full rounded-full"
                  style={{ backgroundColor: selectedChurch.color || '#3B82F6' }}
                />
                <SheetHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="capitalize">
                      {t(`churches.types.${selectedChurch.type}`) || selectedChurch.type}
                    </Badge>
                    <Badge variant="secondary" className="capitalize">
                      {t(`churches.statuses.${selectedChurch.status}`) || selectedChurch.status}
                    </Badge>
                  </div>
                  <SheetTitle className="text-xl font-bold leading-snug">{selectedChurch.name}</SheetTitle>
                  <SheetDescription className="flex items-center gap-1 text-xs">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                    {[selectedChurch.city, selectedChurch.state].filter(Boolean).join(', ')}
                  </SheetDescription>
                </SheetHeader>
              </div>

              {/* Information Grid */}
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-muted/40 border">
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground font-medium">{t('churches.tree.drawer.members')}</p>
                    <p className="text-lg font-bold text-foreground">{selectedChurch.total_members ?? 0}</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground font-medium">{t('churches.tree.drawer.district')}</p>
                    <p className="text-sm font-semibold text-foreground truncate">
                      {selectedChurch.district?.name || t('churches.tree.no_district')}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 divide-y">
                  {selectedChurch.address && (
                    <div className="pt-2 flex items-start gap-2.5">
                      <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t('churches.tree.drawer.address')}</p>
                        <p className="font-medium text-xs">{selectedChurch.address}</p>
                      </div>
                    </div>
                  )}

                  {selectedChurch.email && (
                    <div className="pt-2 flex items-start gap-2.5">
                      <Mail className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t('churches.tree.drawer.email')}</p>
                        <p className="font-medium text-xs break-all">{selectedChurch.email}</p>
                      </div>
                    </div>
                  )}

                  {selectedChurch.responsible?.name && (
                    <div className="pt-2 flex items-start gap-2.5">
                      <User className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t('churches.tree.drawer.responsible')}</p>
                        <p className="font-medium text-xs">{selectedChurch.responsible.name}</p>
                      </div>
                    </div>
                  )}

                  {selectedChurch.assistant?.name && (
                    <div className="pt-2 flex items-start gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t('churches.tree.drawer.assistant')}</p>
                        <p className="font-medium text-xs">{selectedChurch.assistant.name}</p>
                      </div>
                    </div>
                  )}

                  {selectedChurch.foundation_date && (
                    <div className="pt-2 flex items-start gap-2.5">
                      <Calendar className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-muted-foreground">{t('churches.tree.drawer.foundation')}</p>
                        <p className="font-medium text-xs">{selectedChurch.foundation_date}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-4">
                <Button className="w-full" onClick={() => router.push(`/churches/${selectedChurch.id}`)}>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {t('churches.tree.drawer.btn_view_full')}
                </Button>

                <PermissionGuard permissions={[PERMISSIONS.CHURCHES.EDIT]}>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => router.push(`/churches/${selectedChurch.id}/edit`)}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    {t('churches.tree.drawer.btn_edit')}
                  </Button>
                </PermissionGuard>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default function ChurchTreeContent() {
  return (
    <ReactFlowProvider>
      <ChurchTreeCanvas />
    </ReactFlowProvider>
  )
}
