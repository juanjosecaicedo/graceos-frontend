"use client";

import { useRef, type TouchEvent } from "react";

const MAX_OFFSET = 72;
const TRIGGER_OFFSET = 52;

/** Deslizar un mensaje hacia la derecha para responderlo. */
export function useSwipeToReply(onReply: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const offset = useRef(0);

  const move = (e: TouchEvent<HTMLElement>, value: number) => {
    offset.current = value;
    e.currentTarget.style.transform = value ? `translateX(${value}px)` : "";
  };

  return {
    onTouchStart: (e: TouchEvent<HTMLElement>) => {
      start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    onTouchMove: (e: TouchEvent<HTMLElement>) => {
      if (!start.current) return;
      const dx = e.touches[0].clientX - start.current.x;
      const dy = Math.abs(e.touches[0].clientY - start.current.y);
      // Deslizar no es desplazarse: el chat debe seguir pegado al final.
      if (Math.abs(dx) > dy) e.stopPropagation();
      move(e, dx > dy ? Math.min(MAX_OFFSET, Math.max(0, dx)) : 0);
    },
    onTouchEnd: (e: TouchEvent<HTMLElement>) => {
      const shouldReply = offset.current > TRIGGER_OFFSET;
      start.current = null;
      move(e, 0);
      if (shouldReply) onReply();
    },
    onTouchCancel: (e: TouchEvent<HTMLElement>) => {
      start.current = null;
      move(e, 0);
    },
  };
}
