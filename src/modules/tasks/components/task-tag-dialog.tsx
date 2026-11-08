"use client";

import React, { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTaskTags } from "../hooks/useTasks";
import { useTaskTagsMutations } from "../hooks/useTaskTagsMutations";
import { TaskTagResource } from "../types";
import { Plus, Tag, Search, X, Loader2 } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { TaskTagForm } from "./task-tag-form";
import { TaskTagListItem } from "./task-tag-list-item";

interface TaskTagDialogProps {
  churchId: number;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelectTag?: (tagId: number) => void;
}

export function TaskTagDialog({ churchId, trigger, open: controlledOpen, onOpenChange: setControlledOpen, onSelectTag }: TaskTagDialogProps) {
  const { t } = useTranslation();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = controlledOpen !== undefined ? setControlledOpen : setInternalOpen;
  const { data: tagsResponse, isLoading } = useTaskTags({ church_id: churchId });
  const { createTaskTag, updateTaskTag, deleteTaskTag } = useTaskTagsMutations();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<TaskTagResource | null>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#3B82F6");
  const [description, setDescription] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const tags = useMemo(() => tagsResponse?.data || [], [tagsResponse]);
  const filteredTags = useMemo(() => {
    if (!searchQuery.trim()) return tags;
    const q = searchQuery.toLowerCase().trim();
    return tags.filter((t) => t.attributes.name.toLowerCase().includes(q) || t.attributes.description?.toLowerCase().includes(q));
  }, [tags, searchQuery]);
  const handleStartCreate = () => { setEditingTag(null); setName(""); setColor("#3B82F6"); setDescription(""); setIsFormOpen(true); };
  const handleStartEdit = (t: TaskTagResource) => { setEditingTag(t); setName(t.attributes.name || ""); setColor(t.attributes.color || "#3B82F6"); setDescription(t.attributes.description || ""); setIsFormOpen(true); };
  const handleCancelForm = () => { setIsFormOpen(false); setEditingTag(null); setName(""); setDescription(""); };
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingTag) {
      await updateTaskTag.mutateAsync({ id: editingTag.id, data: { name: name.trim(), color, description: description.trim() || null } });
    } else {
      const newTag = await createTaskTag.mutateAsync({ church_id: churchId, name: name.trim(), color, description: description.trim() || null, is_active: true });
      if (onSelectTag && newTag?.id) { onSelectTag(Number(newTag.id)); setOpen?.(false); }
    }
    handleCancelForm();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-xl p-0 gap-0 overflow-hidden rounded-2xl border border-border/80 shadow-lg">
        <DialogHeader className="p-6 pb-4 border-b border-border/60 bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0 ring-1 ring-primary/20"><Tag className="size-5" /></div>
            <div className="space-y-0.5"><DialogTitle className="text-lg font-semibold tracking-tight">{t("tasks.tags.title")}</DialogTitle><DialogDescription className="text-xs text-muted-foreground line-clamp-1">{t("tasks.tags.subtitle")}</DialogDescription></div>
          </div>
        </DialogHeader>
        <div className="p-6 space-y-4">
          {isFormOpen ? (
            <TaskTagForm editingTag={editingTag} name={name} setName={setName} color={color} setColor={setColor} description={description} setDescription={setDescription} isSaving={createTaskTag.isPending || updateTaskTag.isPending} onSave={handleSave} onCancel={handleCancelForm} />
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                <Input placeholder={t("tasks.tags.search_placeholder")} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-8 h-8 text-xs bg-muted/30" />
                {searchQuery && <button type="button" onClick={() => setSearchQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"><X className="size-3" /></button>}
              </div>
              <Button type="button" variant="default" size="sm" onClick={handleStartCreate} className="h-8 text-xs gap-1.5 shadow-xs shrink-0"><Plus className="size-3.5" /><span>{t("tasks.tags.new_tag")}</span></Button>
            </div>
          )}
          <div className="rounded-xl border border-border/70 bg-background/50 overflow-hidden">
            <ScrollArea className="h-[320px] p-3">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-2"><Loader2 className="size-5 animate-spin text-muted-foreground" /><p className="text-xs text-muted-foreground">{t("tasks.general.loading")}</p></div>
              ) : filteredTags.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center px-4 space-y-2"><p className="text-xs font-medium text-foreground">{searchQuery ? t("tasks.tags.no_search_results") : t("tasks.tags.empty")}</p></div>
              ) : (
                <div className="space-y-2">{filteredTags.map((tag) => <TaskTagListItem key={tag.id} tag={tag} isDeleting={deleteTaskTag.isPending} onSelectTag={(id) => { onSelectTag?.(id); setOpen?.(false); }} onEdit={handleStartEdit} onDelete={async (tg) => { if (confirm(t("tasks.tags.delete_confirm", { name: tg.attributes.name }))) { await deleteTaskTag.mutateAsync(tg.id); if (editingTag?.id === tg.id) handleCancelForm(); } }} />)}</div>
              )}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
