"use client";

import { useState } from "react";
import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FilePickerField, FilePickerDialog, type PickedFile } from "@/components/file-picker";
import { FileExtensionIcon, formatFileSize } from "@/components/file-picker/extension-groups";
import { LessonFormData } from "@/modules/schools-training/validations";
import { LessonFileSummary } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";
import { Link2, Plus, Trash2, Video } from "lucide-react";

interface Props {
  form: UseFormReturn<LessonFormData>;
  churchId?: number;
  initialVideoFile?: LessonFileSummary | null;
  initialResources?: LessonFileSummary[];
}

export function LessonMediaResourcesSection({ form, churchId, initialVideoFile, initialResources = [] }: Props) {
  const { t } = useTranslation();
  const watchedVideoFileId = useWatch({ control: form.control, name: "video_file_id" });
  const [videoMode, setVideoMode] = useState<"url" | "file">(initialVideoFile || watchedVideoFileId ? "file" : "url");
  const [selectedVideo, setSelectedVideo] = useState<PickedFile | null>(initialVideoFile ?? null);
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

  return (
    <div className="space-y-3 pt-1">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <FieldLabel>{t("schools.lessons.video")}</FieldLabel>
          <div className="flex items-center gap-1 rounded-md border p-0.5 bg-muted/40">
            <Button type="button" size="sm" variant={videoMode === "url" ? "default" : "ghost"} className="h-6 px-2 text-xs gap-1" onClick={() => setVideoMode("url")}>
              <Link2 className="size-3" /> {t("schools.lessons.video_source_youtube")}
            </Button>
            <Button type="button" size="sm" variant={videoMode === "file" ? "default" : "ghost"} className="h-6 px-2 text-xs gap-1" onClick={() => setVideoMode("file")}>
              <Video className="size-3" /> {t("schools.lessons.video_source_storage")}
            </Button>
          </div>
        </div>
        {videoMode === "url" ? (
          <Controller
            control={form.control}
            name="video_url"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <Input id={field.name} placeholder={t("schools.lessons.video_placeholder")} value={field.value ?? ""} onChange={(e) => { field.onChange(e); if (e.target.value) handleVideoFile(null); }} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        ) : (
          <FilePickerField value={selectedVideo} onChange={handleVideoFile} accept={["video/*"]} churchId={churchId} aspect="banner" emptyLabel={t("schools.lessons.upload_video")} />
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <FieldLabel>{t("schools.lessons.resources_label")}</FieldLabel>
          <Button type="button" variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => setPickerOpen(true)}>
            <Plus className="size-3" /> {t("schools.lessons.add_resource")}
          </Button>
        </div>
        {resources.length > 0 && (
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {resources.map((res) => (
              <div key={res.id} className="flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 bg-muted/20 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <FileExtensionIcon extension={res.file_extension} className="size-4 text-primary shrink-0" />
                  <span className="truncate font-medium">{res.name}</span>
                  <span className="text-muted-foreground shrink-0">({formatFileSize(res.size)})</span>
                </div>
                <Button type="button" variant="ghost" size="icon" className="size-6 text-destructive shrink-0" onClick={() => syncResources(resources.filter((r) => r.id !== res.id))}>
                  <Trash2 className="size-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
        <FilePickerDialog open={pickerOpen} onOpenChange={setPickerOpen} onSelect={(f) => !resources.some((r) => r.id === f.id) && syncResources([...resources, f])} accept={["document/*", "spreadsheet/*", "presentation/*", "archive/*"]} churchId={churchId} multipleUpload />
      </div>
    </div>
  );
}
