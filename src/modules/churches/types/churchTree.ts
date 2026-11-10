export interface ChurchTreeNodeData extends Record<string, unknown> {
  [key: string]: unknown;
  label: string;
  id: number;
  name: string;
  type: "church" | "child_church" | "cell" | "preaching_point" | "mission_field" | string;
  status: "active" | "development" | "inactive" | "closed" | string;
  city: string | null;
  address: string | null;
  state: string | null;
  email: string | null;
  foundation_date: string | null;
  color: string | null;
  district_id: number | null;
  parent_id: number | null;
  responsible_id: number | null;
  assistant_id: number | null;
  logo_id: number | null;
  total_members: number;
  district?: { id: number; name: string } | null;
  responsible?: { id: number; name: string } | null;
  assistant?: { id: number; name: string } | null;
  logo?: { id: number; path: string } | null;
}

export interface ChurchFlowNode {
  id: string;
  type: string;
  data: ChurchTreeNodeData;
  position: { x: number; y: number };
  sourcePosition?: string;
  targetPosition?: string;
}

export interface ChurchFlowEdge {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
  label?: string;
}

export interface ChurchTreeHierarchyNode {
  id: number;
  name: string;
  type: string;
  status: string;
  city: string | null;
  color: string | null;
  total_members: number;
  children: ChurchTreeHierarchyNode[];
}

export interface ChurchTreeResponse {
  data: {
    nodes: ChurchFlowNode[];
    edges: ChurchFlowEdge[];
    tree: ChurchTreeHierarchyNode[];
  };
}
