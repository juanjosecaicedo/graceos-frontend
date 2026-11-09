import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { useRoles } from "./useRolesQueries";
import { useRolesMutations } from "./useRolesMutations";
import { usePermissionsMatrix, useTogglePermission } from "./usePermissionsMatrix";
import type { RoleResource, CreateRoleData, UpdateRoleData } from "../types";
import type { RoleFormValues } from "../types/role-form";

export function useRolesPageState() {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleResource | null>(null);
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());
  const [permissionSearch, setPermissionSearch] = useState("");

  const { data, isLoading } = useRoles({ per_page: 100 });
  const { create, update, destroy } = useRolesMutations();
  const { data: matrixData, isLoading: matrixLoading } = usePermissionsMatrix();
  const togglePermission = useTogglePermission();

  const form = useForm<RoleFormValues>({ defaultValues: { name: "", guard_name: "web" } });

  const filteredGroups = useMemo(() => {
    if (!matrixData) return [];
    const term = permissionSearch.trim().toLowerCase();
    if (!term) return matrixData.groups;
    return matrixData.groups
      .map((g) => ({
        ...g,
        permissions: g.permissions.filter((p) => p.label.toLowerCase().includes(term) || p.key.toLowerCase().includes(term)),
      }))
      .filter((g) => g.permissions.length > 0);
  }, [matrixData, permissionSearch]);

  const openCreate = () => {
    setSelectedRole(null);
    form.reset({ name: "", guard_name: "web" });
    setIsDialogOpen(true);
  };

  const openEdit = (role: RoleResource) => {
    setSelectedRole(role);
    form.reset({ name: role.attributes.name, guard_name: role.attributes.guard_name });
    setIsDialogOpen(true);
  };

  const openDuplicate = (role: RoleResource) => {
    setSelectedRole(null);
    form.reset({ name: `${role.attributes.name} ${t("roles.copy_suffix")}`, guard_name: role.attributes.guard_name });
    setIsDialogOpen(true);
  };

  const onSubmit = async (values: RoleFormValues) => {
    if (selectedRole) {
      const payload: UpdateRoleData = { id: selectedRole.id, ...values };
      await update.mutateAsync(payload);
    } else {
      const payload: CreateRoleData = { ...values };
      await create.mutateAsync(payload);
    }
    setIsDialogOpen(false);
  };

  const toggleExpanded = (id: string) => {
    setExpandedRoles((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return {
    form,
    data,
    isLoading,
    matrixData,
    matrixLoading,
    filteredGroups,
    togglePermission,
    destroy,
    isDialogOpen,
    setIsDialogOpen,
    selectedRole,
    expandedRoles,
    permissionSearch,
    setPermissionSearch,
    openCreate,
    openEdit,
    openDuplicate,
    onSubmit,
    toggleExpanded,
  };
}
