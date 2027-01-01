import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import type { CollectionResource } from "../types";

/** Qué puede hacer la persona en este recaudo. Cerrado, solo se consulta. */
export function useCollectionAccess({ attributes: { is_active } }: CollectionResource) {
  const { hasPermission } = usePermissions();
  const { CREATE, EDIT, DELETE } = PERMISSIONS.EVENT_COLLECTIONS;

  return {
    canCreate: is_active && hasPermission(CREATE),
    canEdit: is_active && hasPermission(EDIT),
    canVoid: is_active && hasPermission(DELETE),
    canReopen: !is_active && hasPermission(EDIT),
    canDelete: hasPermission(DELETE),
  };
}
