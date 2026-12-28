"use client";

import { createContext, useContext } from "react";

/** Abre el formulario de nueva encuesta del chat abierto; null fuera de un chat. */
export const ChatPollContext = createContext<(() => void) | null>(null);

export const useOpenPollComposer = () => useContext(ChatPollContext);
