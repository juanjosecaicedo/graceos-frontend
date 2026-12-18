"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { useMessageScroller } from "@/components/ui/message-scroller";

const HIGHLIGHT_MS = 1800;

/** Lleva a un mensaje citado, cargando el historial si todavía no está. */
export function useJumpToMessage(loadMessage: (id: number) => Promise<boolean>) {
  const { t } = useTranslation();
  const { scrollToMessage } = useMessageScroller();
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const jumpToMessage = useCallback(async (id: number) => {
    if (!(await loadMessage(id))) {
      toast.info(t("chat.reply.not_found"));
      return;
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setHighlightedId(id);
    requestAnimationFrame(() => {
      scrollToMessage(String(id), { align: "center", behavior: reduceMotion ? "auto" : "smooth" });
    });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setHighlightedId(null), HIGHLIGHT_MS);
  }, [loadMessage, scrollToMessage, t]);

  return { highlightedId, jumpToMessage };
}
