export interface PermissionItem {
  key: string;
  label: string;
}

export interface PermissionGroup {
  key: string;
  name: string;
  permissions: PermissionItem[];
}

export interface PermissionMatrixRole {
  id: number;
  name: string;
  permissions: string[];
}

export interface PermissionsMatrix {
  roles: PermissionMatrixRole[];
  groups: PermissionGroup[];
}

export interface TogglePermissionPayload {
  role_id: number;
  permission_name: string;
}

export interface TogglePermissionResponse {
  assigned: boolean;
  role: string;
  permission: string;
}
