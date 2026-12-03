"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/lib/toast";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import PasswordField from "@/components/password-field";
import { useTranslation } from "@/context/i18n-context";
import { userPasswordSchema, type UserPasswordFormData } from "../validations";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId?: string | number;
}

export function UserPasswordDialog({ open, onOpenChange, userId }: Props) {
  const { t } = useTranslation();
  const form = useForm<UserPasswordFormData>({
    resolver: zodResolver(userPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (data: UserPasswordFormData) => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update password");
      toast.success(t("users.messages.password_updated"), {
        description: t("users.messages.password_updated_desc"),
      });
      onOpenChange(false);
      form.reset({ password: "", confirmPassword: "" });
    } catch {
      toast.error(t("common.error"), {
        description: t("users.messages.password_update_error"),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{t("users.password_dialog.title")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <PasswordField
            control={form.control}
            name="password"
            label={t("users.password_dialog.password")}
            autoComplete="new-password"
          />
          <PasswordField
            control={form.control}
            name="confirmPassword"
            label={t("users.password_dialog.confirm_password")}
            autoComplete="new-password"
          />
          <DialogFooter className="pt-2">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? (
                <>
                  <Spinner data-icon="inline-start" />
                  {t("users.form.saving")}
                </>
              ) : (
                t("users.password_dialog.change_button")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

