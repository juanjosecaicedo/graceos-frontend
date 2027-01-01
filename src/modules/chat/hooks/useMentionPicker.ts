"use client";

import { useState, type KeyboardEvent, type RefObject } from "react";
import { insertMention, keptMentions, matchPeople, mentionQuery } from "../utils/mentions";
import type { ChatMention, MentionablePerson } from "../types";

interface Options {
  text: string;
  setText: (text: string) => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  people: MentionablePerson[];
}

/**
 * Menciones con @ como en WhatsApp: al escribir @ se abre la lista de personas
 * del grupo, se filtra con lo que sigue y al elegir queda «@Nombre » en el texto.
 */
export function useMentionPicker({ text, setText, textareaRef, people }: Options) {
  const [caret, setCaret] = useState(0);
  const [active, setActive] = useState(0);
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);
  const [mentions, setMentions] = useState<ChatMention[]>([]);

  const found = people.length ? mentionQuery(text, caret) : null;
  const matches = found && found.start !== dismissedAt ? matchPeople(people, found.query) : [];
  const open = matches.length > 0;
  const current = Math.min(active, matches.length - 1);

  const syncCaret = () => {
    setCaret(textareaRef.current?.selectionStart ?? text.length);
    setActive(0);
  };

  const pick = (person: MentionablePerson) => {
    if (!found) return;
    const next = insertMention(text, found.start, caret, person.name);
    setText(next.text);
    setMentions((list) => [...list, { type: person.type, id: person.id, name: person.name }]);
    setCaret(next.caret);
    setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(next.caret, next.caret);
    }, 0);
  };

  /** Flechas, Enter, Tab y Esc manejan la lista mientras está abierta. */
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>): boolean => {
    if (!open) return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((current + step + matches.length) % matches.length);
      return true;
    }
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      pick(matches[current]);
      return true;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setDismissedAt(found?.start ?? null);
      return true;
    }
    return false;
  };

  return {
    open, matches, active: current, setActive, pick, handleKeyDown, syncCaret,
    /** Las menciones que siguen en el texto que se envía. */
    mentionsFor: (body: string) => keptMentions(body, mentions).map(({ type, id }) => ({ type, id })),
    setMentions,
  };
}
