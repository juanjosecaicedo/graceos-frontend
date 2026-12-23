"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { getEcho } from "@/lib/echo";
import { NewsLiveEvent } from "../types";
import { newsKeys } from "../types/news-keys";
import { liveEngagement } from "../utils/live-engagement";
import { patchCachedNews } from "../utils/news-cache";

const CHANNEL = "news";
const EVENT = ".news.changed";
/** Several changes in a row are read from the API only once. */
const SETTLE_MS = 400;

/** Keeps the news on screen up to date with what others do, without reloading. */
export function useNewsLive() {
  const { user } = useAuth();
  const user_id = user?.id;
  const queryClient = useQueryClient();

  useEffect(() => {
    const echo = user_id ? getEcho() : null;
    if (!echo) return;

    const timers = new Map<string, ReturnType<typeof setTimeout>>();
    const refresh = (queryKey: readonly unknown[]) => {
      const key = JSON.stringify(queryKey);
      clearTimeout(timers.get(key));
      timers.set(key, setTimeout(() => queryClient.invalidateQueries({ queryKey }), SETTLE_MS));
    };

    const onChange = (event: NewsLiveEvent) => {
      if (event.change === "entry" || event.change === "removed") return refresh(newsKeys.all);

      patchCachedNews(queryClient, String(event.id), (attrs) => liveEngagement(attrs, event, user_id));
      refresh(newsKeys.summary());
      if (event.change === "comments") refresh(newsKeys.comments(event.id));
    };

    // Every (re)connection catches up on what happened without one.
    const channel = echo.private(CHANNEL).listen(EVENT, onChange).subscribed(() => refresh(newsKeys.all));

    return () => {
      timers.forEach(clearTimeout);
      channel.stopListening(EVENT, onChange);
      echo.leave(CHANNEL);
    };
  }, [user_id, queryClient]);
}
