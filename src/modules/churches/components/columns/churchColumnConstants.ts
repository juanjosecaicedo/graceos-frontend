export const TYPE_KEYS: Record<string, string> = {
  church: "churches.types.church",
  child_church: "churches.types.child_church",
  cell: "churches.types.cell",
  preaching_point: "churches.types.preaching_point",
  mission_field: "churches.types.mission_field",
};

export const STATUS_KEYS: Record<string, string> = {
  active: "churches.statuses.active",
  development: "churches.statuses.development",
  inactive: "churches.statuses.inactive",
  closed: "churches.statuses.closed",
};

export const STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  development: "secondary",
  inactive: "destructive",
  closed: "outline",
};
