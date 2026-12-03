"use client";

import { RefObject, useEffect, useState } from "react";

/**
 * Follows which section of a song chart the reader is on: the last card whose top
 * has passed the upper part of the screen. [jump] scrolls to a section's card.
 */
export function useActiveSongPart(container: RefObject<HTMLElement | null>, deps: unknown) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-song-part]"));
    if (cards.length === 0) return;
    const pick = () => {
      const line = window.innerHeight * 0.35;
      let current = 0;
      cards.forEach((card, i) => {
        if (card.getBoundingClientRect().top <= line) current = i;
      });
      setActive(current);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", pick, { capture: true });
  }, [container, deps]);

  const jump = (part: number) => {
    container.current
      ?.querySelector<HTMLElement>(`[data-song-part="${part}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(part);
  };

  return { active, jump };
}
