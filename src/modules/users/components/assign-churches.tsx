"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Dispatch, SetStateAction, useState } from "react";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import ChurchMultiSelect from "@/components/form/church-multi-select-field";
import { Spinner } from "@/components/ui/spinner";
import { useQueryClient } from "@tanstack/react-query";
import { userKeys } from "@/lib/cache/user-keys";
import { useTranslation } from "@/context/i18n-context";
import type { UserResource } from "@/modules/users/types";

interface AssignChurchesForm {
  church_ids: number[];
}

export default function AssignChurches({
  userToAssignChurch,
  setUserToAssignChurchAction,
}: {
  userToAssignChurch: {
    user: UserResource;
    showDialog: boolean;
    churchIds: number[];
  } | null;
  setUserToAssignChurchAction: Dispatch<
    SetStateAction<{
      user: UserResource;
      showDialog: boolean;
      churchIds: number[];
    } | null>
  >;
}) {
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const form = useForm<AssignChurchesForm>({
    defaultValues: { church_ids: [] },
  });

  if (!userToAssignChurch) {
    return <></>;
  }

  const fullName = userToAssignChurch.user.attributes.name;

  const onSubmit = async (data: AssignChurchesForm) => {
    try {
      setLoading(true);
      await fetch("/api/users/assign-churches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: Number(userToAssignChurch.user.id),
          church_ids: data.church_ids,
        }),
      });

      queryClient.invalidateQueries({ queryKey: userKeys.list({}) });
      setUserToAssignChurchAction(null);
    } catch (e) {
      console.error("Error al asignar iglesias:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={userToAssignChurch.showDialog}
      onOpenChange={(open) => {
        setUserToAssignChurchAction({
          user: userToAssignChurch.user,
          showDialog: open,
          churchIds: userToAssignChurch.churchIds,
        });
      }}
    >
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {t("users.assign_churches.title", { fullName })}
          </DialogTitle>
          <DialogDescription>
            {t("users.assign_churches.description", { fullName })}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <ChurchMultiSelect
            form={form}
            name="church_ids"
            label={t("users.assign_churches.select_churches")}
            defaultValue={userToAssignChurch.churchIds}
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading && <Spinner />}
              {loading
                ? t("users.assign_churches.assigning")
                : t("users.assign_churches.assign")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
