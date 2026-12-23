"use client";

import { createContext, useContext } from "react";

/** Abre el perfil de un miembro desde su foto o su nombre, sin pasarlo por cada fila. */
export const ChatProfileContext = createContext<((memberId: number) => void) | null>(null);

export function useOpenChatProfile() {
  return useContext(ChatProfileContext);
}
