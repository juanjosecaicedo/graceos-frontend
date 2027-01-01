"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTranslation } from "@/context/i18n-context";
import { getDocsUrlForPath } from "../config/docs-route-map";

const STORAGE_KEY = "graceos_docs_button_hidden_v1";
const CHANGE_EVENT = "graceos-docs-btn-visibility";

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
};

const getSnapshot = () => {
  try { return localStorage.getItem(STORAGE_KEY) === "true"; } catch { return false; }
};

function resolveDocsHref(docsUrl: string, locale: string): string {
  if (/^https?:\/\//i.test(docsUrl)) return docsUrl;
  const normalized = docsUrl.startsWith("/") ? docsUrl : `/${docsUrl}`;
  return normalized === `/${locale}` || normalized.startsWith(`/${locale}/`)
    ? normalized
    : `/${locale}${normalized}`;
}

export function FloatingDocsButton({ docsUrl }: { docsUrl?: string }) {
  const pathname = usePathname();
  const { locale, t } = useTranslation();
  const hidden = useSyncExternalStore(subscribe, getSnapshot, () => false);

  const toggleHidden = (next: boolean) => {
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch { /* ignore storage errors */ }
  };

  // Ni el inicio, ni donde taparía el botón de enviar (chat) o de guardar (tomar asistencia, prédicas, recaudos).
  if (/\/(dashboard|chat|attendance\/take|(sermons|event-collections)\/.+)$/.test(pathname)) return null;
  if (hidden) {
    return (
      <div className="fixed right-0 bottom-6 z-40">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={() => toggleHidden(false)}
              aria-label={t("docs.floating_show")}
              className="h-9 w-6 rounded-l-full rounded-r-none border border-r-0 shadow-md"
            >
              <HelpCircle className="size-3.5" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">{t("docs.floating_show")}</TooltipContent>
        </Tooltip>
      </div>
    );
  }

  const href = resolveDocsHref(docsUrl ?? getDocsUrlForPath(pathname), locale);
  const label = t("docs.floating_button");

  return (
    <div className="group fixed right-6 bottom-6 z-40">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button asChild size="icon" className="size-11 rounded-full shadow-lg">
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
              <HelpCircle className="size-5" aria-hidden="true" />
            </a>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">{label}</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={() => toggleHidden(true)}
            aria-label={t("docs.floating_hide")}
            className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground opacity-0 shadow-xs transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="top">{t("docs.floating_hide")}</TooltipContent>
      </Tooltip>
    </div>
  );
}
