"use client";

import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { UserAttributes } from "@/types/users";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ChurchMultiSelect from "@/components/form/church-multi-select-field";
import { Spinner } from "@/components/ui/spinner";
import { useQueryClient } from "@tanstack/react-query";
import { userKeys } from "@/lib/cache/user-keys";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "sonner";

type AssignChurchState = { user: UserAttributes; showDialog: boolean; churchIds: number[] } | null;
const assignChurchesSchema = z.object({ churchIds: z.array(z.number()) });

export default function AssignChurches({
  userToAssignChurch,
  setUserToAssignChurchAction,
}: {
  userToAssignChurch: AssignChurchState;
  setUserToAssignChurchAction: Dispatch<SetStateAction<AssignChurchState>>;
}) {
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const form = useForm<z.infer<typeof assignChurchesSchema>>({
    resolver: zodResolver(assignChurchesSchema),
    defaultValues: { churchIds: userToAssignChurch?.churchIds ?? [] },
  });

  useEffect(() => {
    if (userToAssignChurch) form.reset({ churchIds: userToAssignChurch.churchIds ?? [] });
  }, [userToAssignChurch, form]);

  if (!userToAssignChurch) return null;
  const fullName = `${userToAssignChurch.user.name}`;

  const onSubmit = async (data: z.infer<typeof assignChurchesSchema>) => {
    try {
      setLoading(true);
      const res = await fetch("/api/users/assign-churches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userToAssignChurch.user.id, church_ids: data.churchIds }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload?.message || t("users.messages.assign_churches_error"));
      toast.success(t("users.messages.assign_churches_success"));
      await queryClient.invalidateQueries({ queryKey: userKeys.all });
      setUserToAssignChurchAction(null);
    } catch (error) {
      toast.error(t("users.messages.assign_churches_error"), {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={userToAssignChurch.showDialog} onOpenChange={(open) => setUserToAssignChurchAction({ ...userToAssignChurch, showDialog: open })}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("users.assign_churches.title", { fullName })}</DialogTitle>
          <DialogDescription>{t("users.assign_churches.description", { fullName })}</DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <ChurchMultiSelect form={form} name="churchIds" label={t("users.assign_churches.select_churches")} defaultValue={userToAssignChurch.churchIds} />
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading && <Spinner />}
              {loading ? t("users.assign_churches.assigning") : t("users.assign_churches.assign")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
