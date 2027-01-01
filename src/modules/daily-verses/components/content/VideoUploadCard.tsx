"use client";

import { useEffect } from "react";
import { RotateCw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/context/i18n-context";
import { useVideoUpload } from "../../hooks/useVideoUpload";
import type { PublicContentConfig } from "../../types";
import type { UploadedVideo } from "../../types/video-upload";

interface Props {
  token: string;
  config: PublicContentConfig;
  fileName?: string | null;
  error?: string;
  onUploaded: (video: UploadedVideo, file: File) => void;
  onUploadingChange: (uploading: boolean) => void;
}

/** Video picker that survives unstable mobile connections. */
export function VideoUploadCard({ token, config, fileName, error, onUploaded, onUploadingChange }: Props) {
  const { t } = useTranslation();
  const upload = useVideoUpload(token, config, onUploaded);
  const message = upload.error ?? error;

  useEffect(() => onUploadingChange(upload.is_uploading), [upload.is_uploading, onUploadingChange]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Without this, choosing the same file again after an error does nothing.
    event.target.value = "";
    if (file) void upload.select(file);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("daily_verse.content.video_section")}</CardTitle>
        <CardDescription>
          {t("daily_verse.content.video_limits", {
            duration: config.video_max_duration_seconds,
            size: config.video_max_size_mb,
            formats: config.video_allowed_formats.join(", "),
          })}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <label className="flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 cursor-pointer hover:border-primary/50 transition-colors">
          <Upload className="size-6 text-muted-foreground mb-2" />
          <span className="text-sm font-medium text-center break-all">
            {fileName || t("daily_verse.content.select_video")}
          </span>
          <input type="file" accept="video/*" className="hidden" onChange={handleChange} />
        </label>
        {upload.is_uploading && (
          <div className="space-y-1.5" role="status">
            <Progress value={upload.progress} />
            <p className="text-xs text-muted-foreground tabular-nums">
              {t(`daily_verse.upload.status.${upload.status}`, { progress: upload.progress })}
            </p>
          </div>
        )}
        {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
        {upload.can_retry && (
          <Button type="button" variant="outline" size="sm" onClick={upload.retry}>
            <RotateCw className="size-4" />
            {t("daily_verse.upload.retry", { progress: upload.progress })}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
