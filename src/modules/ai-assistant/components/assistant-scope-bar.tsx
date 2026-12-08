"use client";

import { ShieldCheckIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useOptionalChurchScope } from "@/modules/church-scope/context";

/** Says which churches the answers cover: the active church, or the whole network. */
export function AssistantScopeBar() {
  const { t } = useTranslation();
  const church = useOptionalChurchScope()?.church;

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 border-b bg-primary/5 px-4 py-2 text-xs" aria-live="polite">
      <ShieldCheckIcon className="size-3.5 shrink-0 text-primary" aria-hidden />
      <span>
        {t("ai.assistant.scope.label")}{" "}
        <strong className="font-semibold">{church ? church.name : t("ai.assistant.scope.all")}</strong>
      </span>
      <span className="text-muted-foreground">
        {"· "}
        {t(church ? "ai.assistant.scope.note_active" : "ai.assistant.scope.note_all")}
      </span>
    </div>
  );
}
