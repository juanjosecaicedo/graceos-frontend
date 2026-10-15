"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/context/i18n-context";

export interface RenameItemDialogProps {
  open: boolean;
  defaultValue?: string;
  title?: string;
  description?: string;
  loading?: boolean;
  onSubmit: (newName: string) => void | Promise<void>;
  onOpenChange: (open: boolean) => void;
}

export function RenameItemDialog({
  open,
  defaultValue = "",
  title,
  description,
  loading = false,
  onSubmit,
  onOpenChange,
}: RenameItemDialogProps) {
  const { t } = useTranslation();
  const [name, setName] = React.useState<string>(defaultValue);
  const [error, setError] = React.useState<string>("");
  const [prevOpen, setPrevOpen] = React.useState(open);

  const displayTitle = title || t("storage_manager.rename");
  const displayDescription = description || t("storage_manager.rename_desc", { name: defaultValue });

  if (open && !prevOpen) {
    setPrevOpen(open);
    setName(defaultValue);
    setError("");
  } else if (open !== prevOpen) {
    setPrevOpen(open);
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = (name ?? "").trim();
    if (!trimmed) {
      setError(t("storage_manager.name_required"));
      return;
    }
    if (trimmed === (defaultValue ?? "").trim()) {
      onOpenChange(false);
      return;
    }
    try {
      await onSubmit(trimmed);
    } catch (err) {
      console.error(err);
      setError(t("storage_manager.rename_error"));
      return;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{displayTitle}</DialogTitle>
          <DialogDescription>{displayDescription}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-name">{t("storage_manager.new_name")}</Label>
            <Input
              id="new-name"
              name="new-name"
              placeholder={t("storage_manager.new_name_placeholder")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              disabled={loading}
              required
            />
            {error && (
              <p className="text-xs text-destructive">{error}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("storage_manager.cancel")}
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? t("storage_manager.saving") : t("storage_manager.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}