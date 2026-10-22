"use client";

import React, { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTaskTags } from "../hooks/useTasks";
import { useTasksMutations } from "../hooks/useTasksMutations";
import { TaskTagResource } from "../types";
import {
  Plus,
  Tag,
  Trash2,
  Check,
  Search,
  Pencil,
  X,
  Palette,
  Loader2,
} from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";

interface TaskTagDialogProps {
  churchId: number;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelectTag?: (tagId: number) => void;
}

const COLOR_PALETTE = [
  "#3B82F6", // Blue
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#10B981", // Emerald
  "#F59E0B", // Amber
  "#EF4444", // Red
  "#06B6D4", // Cyan
  "#F97316", // Orange
  "#6B7280", // Gray
  "#6366F1", // Indigo
];

export function TaskTagDialog({
  churchId,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  onSelectTag,
}: TaskTagDialogProps) {
  const { t } = useTranslation();
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? setControlledOpen : setInternalOpen;

  const { data: tagsResponse, isLoading } = useTaskTags({ church_id: churchId });
  const { createTaskTag, updateTaskTag, deleteTaskTag } = useTasksMutations();

  // Mode: list, create, edit
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<TaskTagResource | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [color, setColor] = useState("#3B82F6");
  const [description, setDescription] = useState("");

  // Search filter
  const [searchQuery, setSearchQuery] = useState("");

  const tags = useMemo(() => tagsResponse?.data || [], [tagsResponse]);

  const filteredTags = useMemo(() => {
    if (!searchQuery.trim()) return tags;
    const query = searchQuery.toLowerCase().trim();
    return tags.filter(
      (tag) =>
        tag.attributes.name.toLowerCase().includes(query) ||
        (tag.attributes.description &&
          tag.attributes.description.toLowerCase().includes(query))
    );
  }, [tags, searchQuery]);

  const handleStartCreate = () => {
    setEditingTag(null);
    setName("");
    setColor("#3B82F6");
    setDescription("");
    setIsFormOpen(true);
  };

  const handleStartEdit = (tag: TaskTagResource) => {
    setEditingTag(tag);
    setName(tag.attributes.name || "");
    setColor(tag.attributes.color || "#3B82F6");
    setDescription(tag.attributes.description || "");
    setIsFormOpen(true);
  };

  const handleCancelForm = () => {
    setIsFormOpen(false);
    setEditingTag(null);
    setName("");
    setDescription("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingTag) {
      // Update existing tag
      await updateTaskTag.mutateAsync({
        id: editingTag.id,
        data: {
          name: name.trim(),
          color,
          description: description.trim() || null,
        },
      });
      handleCancelForm();
    } else {
      // Create new tag
      try {
        const newTag = await createTaskTag.mutateAsync({
          church_id: churchId,
          name: name.trim(),
          color,
          description: description.trim() || null,
          is_active: true,
        });

        handleCancelForm();

        if (onSelectTag && newTag?.id) {
          onSelectTag(Number(newTag.id));
          setOpen?.(false);
        }
      } catch {
        // Handled in mutation toast
      }
    }
  };

  const handleDelete = async (tag: TaskTagResource) => {
    const confirmMsg =
      t("tasks.tags.delete_confirm") ||
      `¿Eliminar la categoría "${tag.attributes.name}"?`;
    if (confirm(confirmMsg)) {
      await deleteTaskTag.mutateAsync(tag.id);
      if (editingTag?.id === tag.id) {
        handleCancelForm();
      }
    }
  };

  const isSaving = createTaskTag.isPending || updateTaskTag.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-xl p-0 gap-0 overflow-hidden rounded-2xl border border-border/80 shadow-lg">
        {/* Header */}
        <DialogHeader className="p-6 pb-4 border-b border-border/60 bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0 ring-1 ring-primary/20">
              <Tag className="size-5" />
            </div>
            <div className="space-y-0.5">
              <DialogTitle className="text-lg font-semibold tracking-tight text-foreground">
                {t("tasks.tags.title") || "Categorías de Tareas"}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground line-clamp-1">
                {t("tasks.tags.subtitle") ||
                  "Gestiona las categorías personalizadas para clasificar las tareas de tu iglesia."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Content body */}
        <div className="p-6 space-y-4">
          {/* Create / Edit Form */}
          {isFormOpen ? (
            <form
              onSubmit={handleSave}
              className="space-y-4 rounded-xl border border-border/80 bg-muted/30 p-4 transition-all"
            >
              <div className="flex items-center justify-between pb-2 border-b border-border/40">
                <div className="flex items-center gap-2">
                  <Palette className="size-4 text-primary" />
                  <span className="text-xs font-semibold text-foreground">
                    {editingTag
                      ? t("tasks.tags.edit_title") || "Editar categoría"
                      : t("tasks.tags.new_tag") || "Nueva categoría"}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-6 text-muted-foreground hover:text-foreground"
                  onClick={handleCancelForm}
                >
                  <X className="size-3.5" />
                </Button>
              </div>

              {/* Tag Name */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="tag-name" className="text-xs font-medium">
                    {t("tasks.tags.name_label") || "Nombre de la categoría"} *
                  </Label>
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {name.length}/80
                  </span>
                </div>
                <Input
                  id="tag-name"
                  placeholder="Ej. Pastoral, Alabanza, Jóvenes..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  className="h-9 text-sm font-medium bg-background"
                  autoFocus
                  required
                />
              </div>

              {/* Color Swatches & Live Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium">
                    {t("tasks.tags.color_label") || "Color"}
                  </Label>
                  {/* Live Tag Badge Preview */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-muted-foreground">
                      {t("tasks.tags.preview") || "Vista previa"}:
                    </span>
                    <span
                      className="inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium border transition-colors shadow-2xs"
                      style={{
                        backgroundColor: `${color}18`,
                        color: color,
                        borderColor: `${color}35`,
                      }}
                    >
                      {name.trim() || t("tasks.general.uncategorized") || "Ejemplo"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 items-center p-2 rounded-lg bg-background border border-border/50">
                  {COLOR_PALETTE.map((c) => {
                    const isSelected = color.toLowerCase() === c.toLowerCase();
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={cn(
                          "size-7 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-110 shadow-2xs cursor-pointer",
                          isSelected
                            ? "ring-2 ring-primary ring-offset-2 scale-105"
                            : "opacity-85 hover:opacity-100"
                        )}
                        style={{ backgroundColor: c }}
                      >
                        {isSelected && <Check className="size-3.5 text-white stroke-[2.5]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description (optional) */}
              <div className="space-y-1.5">
                <Label htmlFor="tag-desc" className="text-xs font-medium">
                  {t("tasks.tags.description_label") || "Descripción (opcional)"}
                </Label>
                <Textarea
                  id="tag-desc"
                  placeholder="Breve nota sobre el propósito o alcance de esta categoría..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={255}
                  rows={2}
                  className="text-xs min-h-[56px] resize-none bg-background"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCancelForm}
                  disabled={isSaving}
                >
                  {t("tasks.tags.cancel") || "Cancelar"}
                </Button>
                <Button
                  type="submit"
                  variant="default"
                  size="sm"
                  disabled={isSaving || !name.trim()}
                  className="shadow-xs"
                >
                  {isSaving ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>{t("tasks.general.saving") || "Guardando..."}</span>
                    </span>
                  ) : (
                    <span>{t("tasks.tags.save") || "Guardar categoría"}</span>
                  )}
                </Button>
              </div>
            </form>
          ) : (
            /* Search and New Tag Action Header */
            <div className="flex items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                <Input
                  placeholder={
                    t("tasks.tags.search_placeholder") || "Buscar categoría..."
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 h-8 text-xs bg-muted/30"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>

              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={handleStartCreate}
                className="h-8 text-xs gap-1.5 shadow-xs shrink-0"
              >
                <Plus className="size-3.5" />
                <span>{t("tasks.tags.new_tag") || "Nueva categoría"}</span>
              </Button>
            </div>
          )}

          {/* Categories List with polished ScrollArea */}
          <div className="rounded-xl border border-border/70 bg-background/50 overflow-hidden">
            <ScrollArea className="h-[320px] p-3">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-2">
                  <Loader2 className="size-5 animate-spin text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">
                    {t("tasks.general.loading") || "Cargando categorías..."}
                  </p>
                </div>
              ) : filteredTags.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center px-4 space-y-2">
                  <div className="flex size-10 items-center justify-center rounded-full bg-muted/60 text-muted-foreground">
                    <Tag className="size-5" />
                  </div>
                  <p className="text-xs font-medium text-foreground">
                    {searchQuery
                      ? "No se encontraron categorías que coincidan"
                      : t("tasks.tags.empty") || "No hay categorías creadas aún"}
                  </p>
                  <p className="text-[11px] text-muted-foreground max-w-[280px]">
                    {searchQuery
                      ? "Intenta con otro término de búsqueda"
                      : "Crea tu primera categoría para organizar las tareas de tu iglesia."}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredTags.map((tag) => {
                    const tagColor = tag.attributes.color || "#3B82F6";
                    return (
                      <div
                        key={tag.id}
                        onClick={() => {
                          if (onSelectTag) {
                            onSelectTag(Number(tag.id));
                            setOpen?.(false);
                          }
                        }}
                        className={cn(
                          "group relative flex items-center justify-between rounded-xl border border-border/60 bg-card p-3 transition-all duration-150 hover:border-border hover:shadow-xs",
                          onSelectTag &&
                            "cursor-pointer hover:bg-muted/40 hover:border-primary/40"
                        )}
                      >
                        {/* Left: Swatch & Name/Description */}
                        <div className="flex items-start gap-3 min-w-0 flex-1 pr-3">
                          <div
                            className="size-3.5 rounded-full shrink-0 mt-0.5 shadow-2xs ring-2 ring-background"
                            style={{ backgroundColor: tagColor }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-foreground tracking-tight truncate">
                                {tag.attributes.name}
                              </span>
                              <span
                                className="inline-flex items-center rounded-md px-1.5 py-0.2 text-[10px] font-medium border shrink-0"
                                style={{
                                  backgroundColor: `${tagColor}15`,
                                  color: tagColor,
                                  borderColor: `${tagColor}30`,
                                }}
                              >
                                {tag.attributes.name}
                              </span>
                            </div>
                            {tag.attributes.description && (
                              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                                {tag.attributes.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {onSelectTag && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              className="h-7 text-xs px-2.5 gap-1 font-medium"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectTag(Number(tag.id));
                                setOpen?.(false);
                              }}
                            >
                              <Check className="size-3" />
                              <span>
                                {t("tasks.actions.select") || "Seleccionar"}
                              </span>
                            </Button>
                          )}

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7 text-muted-foreground hover:text-foreground hover:bg-muted"
                            title="Editar"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartEdit(tag);
                            }}
                          >
                            <Pencil className="size-3.5" />
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            title="Eliminar"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(tag);
                            }}
                            disabled={deleteTaskTag.isPending}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
