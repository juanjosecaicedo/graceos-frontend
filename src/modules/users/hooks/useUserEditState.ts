import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { useUsersMutations } from "./useUsersMutations";
import { userApi } from "../api-client/users";
import type { Role, PaginatedResponse, UserResource } from "../types";
import type { UserFormData } from "../validations";

export function useUserEditState(id: string) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { update } = useUsersMutations();
  const [roles, setRoles] = useState<Role[]>([]);
  const [userData, setUserData] = useState<UserResource | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [isDialogPasswordOpen, setIsDialogPasswordOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      try {
        const rolesRes = await fetch("/api/roles/field");
        if (rolesRes.ok && isMounted) {
          const rolesData: PaginatedResponse<Role> = await rolesRes.json();
          setRoles(rolesData.data);
        }
      } catch {
        toast.error(t("common.error"), { description: t("users.messages.fetch_roles_error") });
      }
      try {
        const user = await userApi.get(id);
        if (isMounted) setUserData(user);
      } catch {
        toast.error(t("common.error"), { description: t("users.messages.fetch_user_error") || "Error loading user" });
        router.push(`/${locale}/users`);
      } finally {
        if (isMounted) setLoadingUser(false);
      }
    };
    loadData();
    return () => { isMounted = false; };
  }, [id, router, t, locale]);

  const handleSubmit = async (data: UserFormData) => {
    if (!userData) return;
    await update.mutateAsync({
      id: userData.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      color: data.color,
      is_system: data.is_system,
      request_new_password: data.request_new_password,
      roles: data.roles,
    });
    router.push(`/${locale}/users`);
  };

  const defaultValues: Partial<UserFormData> = userData
    ? {
        name: userData.attributes.name,
        email: userData.attributes.email,
        phone: userData.attributes.phone || "",
        roles: userData.attributes.roles?.map((r) => r.name) ?? [],
        color: userData.attributes.color || "#3B82F6",
        is_system: userData.attributes.is_system || false,
        request_new_password: userData.attributes.request_new_password || false,
        notes: "",
      }
    : {};

  return {
    roles,
    userData,
    loadingUser,
    isDialogPasswordOpen,
    setIsDialogPasswordOpen,
    handleSubmit,
    defaultValues,
    isSubmitting: update.isPending,
  };
}

