"use client";

import { Fragment } from "react";
import { useOpenChatProfile } from "./chat-profile-context";
import { splitMentions } from "../utils/mentions";
import type { ChatMention } from "../types";

/** Un trozo de texto con cada «@Nombre» resaltado; el de un miembro abre su perfil. */
export function ChatMentionText({ text, mentions }: { text: string; mentions?: ChatMention[] }) {
  const openProfile = useOpenChatProfile();
  return splitMentions(text, mentions).map((piece, i) => {
    const mention = piece.mention;
    if (!mention) return <Fragment key={i}>{piece.text}</Fragment>;
    if (openProfile && mention.type === "member") {
      return (
        <button key={i} type="button" onClick={() => openProfile(mention.id)}
          className="rounded font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
          {piece.text}
        </button>
      );
    }
    return <span key={i} className="font-semibold text-primary">{piece.text}</span>;
  });
}
