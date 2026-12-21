"use client";

import { useEffect, useMemo, useRef } from "react";
import { ImageUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { AVATAR_PHOTO_TYPES } from "@/modules/members/validations/memberAvatarValidation";

interface Props {
  value?: File;
  invalid?: boolean;
  onChange: (file: File | undefined) => void;
}

export function MemberAvatarPhotoField({ value, invalid, onChange }: Props) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const preview = useMemo(() => (value ? URL.createObjectURL(value) : null), [value]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-6 text-center">
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="size-32 rounded-full object-cover" />
      ) : (
        <div className="flex size-32 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <ImageUp className="size-8" />
        </div>
      )}
      <p className="text-sm text-muted-foreground">{t("members.avatar.photo_hint")}</p>
      <input
        ref={inputRef}
        type="file"
        accept={AVATAR_PHOTO_TYPES.join(",")}
        className="sr-only"
        aria-invalid={invalid}
        aria-label={t("members.avatar.choose_photo")}
        onChange={(event) => onChange(event.target.files?.[0])}
      />
      <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>
        {value ? t("members.avatar.choose_other_photo") : t("members.avatar.choose_photo")}
      </Button>
    </div>
  );
}
