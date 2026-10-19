"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { getEcho } from "@/lib/echo";
import { useAuth } from "@/context/auth-context";
import { chatApi } from "../api/chatApi";
import type { PresenceUser } from "../types";

export function useChatPresence() {
  const { user } = useAuth();
  const [onlineUsers, setOnlineUsers] = useState<Map<number, PresenceUser>>(new Map());

  // Heartbeat to keep last_seen_at updated in backend
  useEffect(() => {
    if (!user?.id) return;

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
  }, [user?.id]);

  // Subscribe to Reverb presence channel
  useEffect(() => {
    if (!user?.id || typeof window === "undefined") return;

    const echo = getEcho();
    if (!echo) return;

    if (echo.connector?.pusher?.connection?.state === "disconnected") {
      echo.connector.pusher.connect();
    }

    const channelName = "chat.presence";
    const presenceChannel = echo.join(channelName);

    presenceChannel
      .here((users: PresenceUser[]) => {
        setOnlineUsers(() => {
          const map = new Map<number, PresenceUser>();
          for (const u of users) {
            map.set(Number(u.id), u);
          }
          return map;
        });
      })
      .joining((joiningUser: PresenceUser) => {
        setOnlineUsers((prev) => {
          const next = new Map(prev);
          next.set(Number(joiningUser.id), joiningUser);
          return next;
        });
      })
      .leaving((leavingUser: PresenceUser) => {
        setOnlineUsers((prev) => {
          const next = new Map(prev);
          next.delete(Number(leavingUser.id));
          return next;
        });
      })
      .error((error: unknown) => {
        console.warn("Reverb presence channel error:", error);
      });

    return () => {
      echo.leave(channelName);
    };
  }, [user?.id]);

  const isUserOnline = useCallback(
    (userId: number | null | undefined): boolean => {
      if (!userId) return false;
      return onlineUsers.has(Number(userId));
    },
    [onlineUsers]
  );

  const onlineUserIds = useMemo(() => Array.from(onlineUsers.keys()), [onlineUsers]);

  return {
    onlineUsers,
    onlineUserIds,
    isUserOnline,
  };
}
