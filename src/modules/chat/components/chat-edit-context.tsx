"use client";

import { createContext, useContext } from "react";
import type { ChatMessage } from "../types";

/** Abre la edición de un mensaje desde su menú, sin pasarla por cada fila. */
export const ChatEditContext = createContext<((message: ChatMessage) => void) | null>(null);

export function useStartChatEdit() {
  return useContext(ChatEditContext);
}
