"use client";

import { useEffect } from "react";
import { chatApi } from "../api/chatApi";

export function useChatHeartbeat(userId?: number) {
  useEffect(() => {
    if (!userId) return;

    chatApi.sendHeartbeat().catch(() => {});

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        chatApi.sendHeartbeat().catch(() => {});
      }
    }, 120000);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        chatApi.sendHeartbeat().catch(() => {});
      }
    };

    window.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [userId]);
}

