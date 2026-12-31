"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  /** Ya publicada: guardar no la oculta y hay que pedirlo aparte. */
  isPublished: boolean;
  isSaving: boolean;
  errorCount: number;
  onSave: (isPublished: boolean) => void;
}

/** El botón de envío (Enter) conserva el estado actual: nunca publica ni oculta por accidente. */
export function PublishBar({ isPublished, isSaving, errorCount, onSave }: Props) {
  const { t } = useTranslation();
  const button = "h-12 flex-1 px-5 font-semibold sm:flex-none";

  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-auto -mb-4 flex flex-wrap items-center gap-2.5 border-t bg-card px-4 py-3">
      {errorCount > 0 ? (
        <p role="alert" className="w-full font-medium text-destructive sm:w-auto sm:flex-1">
          {errorCount === 1 ? t("sermons.form.errors_one") : t("sermons.form.errors_many", { count: errorCount })}
        </p>
      ) : (
        <p className="hidden flex-1 text-muted-foreground sm:block">{t("sermons.form.draft_help")}</p>
      )}
      <Button type={isPublished ? "button" : "submit"} variant="outline" className={button} disabled={isSaving} onClick={isPublished ? () => onSave(false) : undefined}>
        {t(isPublished ? "sermons.form.unpublish" : "sermons.form.save_draft")}
      </Button>
      <Button type={isPublished ? "submit" : "button"} className={button} disabled={isSaving} onClick={isPublished ? undefined : () => onSave(true)}>
        {isSaving && <Spinner />}{t(isPublished ? "sermons.form.save_changes" : "sermons.form.publish")}
      </Button>
    </div>
  );
}
