"use client";
import * as React from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  title = "Renombrar",
  description = "Ingresa el nuevo nombre y presiona Guardar.",
  loading = false,
  onSubmit,
  onOpenChange,
}: RenameItemDialogProps) {
  const [name, setName] = React.useState<string>(defaultValue);
  const [error, setError] = React.useState<string>("");
  const [prevOpen, setPrevOpen] = React.useState(open);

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
      setError("El nombre es obligatorio");
      return;
    }
    if (trimmed === (defaultValue ?? "").trim()) {
      // No changes
      onOpenChange(false);
      return;
    }
    try {
      await onSubmit(trimmed);
    } catch (err) {
      console.error(err);
      setError("No se pudo renombrar. Inténtalo nuevamente.");
      return;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          <DialogDescription className="text-base">{description}</DialogDescription>
        </DialogHeader>
        <form className="flex gap-4" onSubmit={handleSubmit}>
          <div className="grid grow gap-3 w-full">
            <Label htmlFor="new-name">Nuevo nombre</Label>
            <Input
              id="new-name"
              name="new-name"
              placeholder="Nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              disabled={loading}
              required
            />
            {error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : null}
          </div>
          <Button type="submit" className="self-end" disabled={loading}>
            {loading ? "Guardando..." : "Guardar"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}