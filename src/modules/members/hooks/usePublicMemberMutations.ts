import { useMutation } from "@tanstack/react-query";
import { MembersApi } from "@/modules/members/api-client/members";
import { ApiError } from "@/types/Api";
import { Member, CreateData } from "@/modules/members/types/members";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

export const usePublicMemberMutations = () => {
  const { t } = useTranslation();

  const register = useMutation<{ data: Member }, ApiError, CreateData>({
    mutationFn: (data) => MembersApi.publicRegister(data),
    onError: (error) => {
      toast.error(t("members.messages.create_error"), {
        position: 'top-right',
        description: error.message,
      })
    },
    onSuccess: (data, newItem) => {
      toast.success(t("members.messages.create_success"), {
        description: t("members.messages.name_desc", { name: `${newItem.firstName} ${newItem.lastName}` }),
        position: 'top-right',
      })
    },
  })

  return {
    register,
    isLoading: register.isPending,
  }
}
