"use client";

import { useState } from "react";
import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FilePickerField, FilePickerDialog, type PickedFile } from "@/components/file-picker";
import { FileExtensionIcon, formatFileSize } from "@/components/file-picker/extension-groups";
import { LessonFormData } from "@/modules/schools-training/validations";
import { LessonFileSummary } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";
import { FileText, Plus, Trash2 } from "lucide-react";

interface Props {
  form: UseFormReturn<LessonFormData>;
  churchId?: number;
  maxOrder?: number;
  initialVideoFile?: LessonFileSummary | null;
  initialThumbnailFile?: LessonFileSummary | null;
  initialResources?: LessonFileSummary[];
}

export function LessonMediaResourcesSection({
  form, churchId, maxOrder = 1, initialVideoFile, initialThumbnailFile, initialResources = [],
}: Props) {
  const { t } = useTranslation();
  const watchedVideoUrl = useWatch({ control: form.control, name: "video_url" });
  const [videoMode, setVideoMode] = useState<"file" | "url">(watchedVideoUrl && !initialVideoFile ? "url" : "file");
  const [selectedVideo, setSelectedVideo] = useState<PickedFile | null>(initialVideoFile ?? null);
  const [selectedThumbnail, setSelectedThumbnail] = useState<PickedFile | null>(initialThumbnailFile ?? null);
  const [resources, setResources] = useState<PickedFile[]>(initialResources);
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleVideoFile = (file: PickedFile | null) => {
    setSelectedVideo(file);
    form.setValue("video_file_id", file?.id ?? null, { shouldDirty: true });
    if (file) form.setValue("video_url", "", { shouldDirty: true });
  };
  const syncResources = (next: PickedFile[]) => {
    setResources(next);
    form.setValue("resource_file_ids", next.map((r) => r.id), { shouldDirty: true });
  };
  const orderOptions = Array.from({ length: Math.max(1, maxOrder) }, (_, i) => i + 1);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <FieldLabel>{t("schools.lessons.video")}</FieldLabel>
          <div className="flex items-center rounded-xl border border-border/80 p-0.5 bg-card">
            {(["file", "url"] as const).map((m) => (
              <button key={m} type="button" onClick={() => setVideoMode(m)} className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${videoMode === m ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold" : "text-muted-foreground"}`}>{m === "file" ? t("schools.lessons.upload_file_tab") : t("schools.lessons.youtube_link_tab")}</button>
            ))}
          </div>
        </div>
        {videoMode === "file" ? (
          <FilePickerField value={selectedVideo} onChange={handleVideoFile} accept={["video/*"]} churchId={churchId} aspect="banner" emptyLabel={t("schools.lessons.upload_video")} />
        ) : (
          <Controller control={form.control} name="video_url" render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}><Input id={field.name} placeholder={t("schools.lessons.video_placeholder")} value={field.value ?? ""} onChange={(e) => { field.onChange(e); if (e.target.value) handleVideoFile(null); }} />{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>
          )} />
        )}
      </div>

      <FilePickerField label={t("schools.lessons.thumbnail_label")} value={selectedThumbnail} onChange={(f) => { setSelectedThumbnail(f); form.setValue("thumbnail_file_id", f?.id ?? null, { shouldDirty: true }); }} accept={["image/*"]} churchId={churchId} aspect="banner" emptyLabel={t("schools.lessons.upload_thumbnail")} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Controller control={form.control} name="duration_minutes" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}><FieldLabel htmlFor={field.name}>{t("schools.lessons.duration_label")}</FieldLabel><Input id={field.name} type="number" min={1} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))} /><p className="text-[11px] text-muted-foreground">{t("schools.lessons.duration_hint")}</p>{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>
        )} />
        <Controller control={form.control} name="order" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("schools.lessons.position_label")}</FieldLabel>
            <Select value={String(field.value ?? maxOrder)} onValueChange={(v) => field.onChange(Number(v))}><SelectTrigger id={field.name} className="w-full"><SelectValue /></SelectTrigger><SelectContent>{orderOptions.map((n) => <SelectItem key={n} value={String(n)}>{n === maxOrder ? t("schools.lessons.position_at_end", { number: n }) : t("schools.lessons.position_lesson_n", { number: n })}</SelectItem>)}</SelectContent></Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between"><FieldLabel>{t("schools.lessons.downloadable_resources")}</FieldLabel><Button type="button" variant="outline" size="sm" className="h-8 rounded-xl text-xs gap-1" onClick={() => setPickerOpen(true)}><Plus className="size-3.5" />{t("schools.lessons.add_resource")}</Button></div>
        {resources.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-muted/15 px-3.5 py-2.5 text-xs text-muted-foreground"><FileText className="size-4 shrink-0" /><span>{t("schools.lessons.resources_empty_hint")}</span></div>
        ) : (
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {resources.map((res) => (
              <div key={res.id} className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 bg-muted/20 text-xs">
                <div className="flex items-center gap-2 min-w-0"><FileExtensionIcon extension={res.file_extension} className="size-4 text-primary shrink-0" /><span className="truncate font-medium">{res.name}</span><span className="text-muted-foreground shrink-0">({formatFileSize(res.size)})</span></div>
                <Button type="button" variant="ghost" size="icon" className="size-6 text-destructive shrink-0" onClick={() => syncResources(resources.filter((r) => r.id !== res.id))}><Trash2 className="size-3.5" /></Button>
              </div>
            ))}
          </div>
        )}
        <FilePickerDialog open={pickerOpen} onOpenChange={setPickerOpen} onSelect={(f) => !resources.some((r) => r.id === f.id) && syncResources([...resources, f])} accept={["image/*", "document/*", "spreadsheet/*", "presentation/*", "archive/*"]} churchId={churchId} multipleUpload />
      </div>
    </div>
  );
}
