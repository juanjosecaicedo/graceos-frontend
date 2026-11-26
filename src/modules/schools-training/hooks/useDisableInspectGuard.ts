"use client";

import { useEffect } from "react";

export function useDisableInspectGuard(enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isF12 = e.key === "F12";
      const isCtrlShiftInspect =
        (e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].includes(key);
      const isViewSourceOrSave =
        (e.ctrlKey || e.metaKey) && ["u", "s"].includes(key);

      if (isF12 || isCtrlShiftInspect || isViewSourceOrSave) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [enabled]);
}
