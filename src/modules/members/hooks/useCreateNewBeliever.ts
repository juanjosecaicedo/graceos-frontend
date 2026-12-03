import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import type { NewBelieverFormData } from "@/modules/members/validations/newBelieverValidation";

export function useCreateNewBeliever() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (data: NewBelieverFormData) => {
      const payload = {
        ...data,
        email: data.email || undefined,
        phone: data.phone || undefined,
        address: data.address || undefined,
        membership_date: data.membership_date || undefined,
        notes: data.notes || undefined,
      };
      const res = await fetch("/api/new-believers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || t("members.new_believer_dialog.error"));
      }
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["spiritual-tracking"] });
      toast.success(t("members.new_believer_dialog.success"), { position: "top-right" });
    },
    onError: (err: Error) => {
      toast.error(err.message || t("members.new_believer_dialog.error"), { position: "top-right" });
    },
  });
}

