"use client";

import { cn } from "cn";
import { ChatMentionText } from "./chat-mention-text";
import { parseLines, type SpanStyle, type TextSpan } from "../utils/format-text";
import type { ChatMention } from "../types";

const SPAN: Record<SpanStyle, string> = {
  plain: "",
  bold: "font-bold",
  italic: "italic",
  strike: "line-through",
  mono: "font-mono text-[0.9em]",
  code: "rounded bg-foreground/10 px-1 py-px font-mono text-[0.86em] [box-decoration-break:clone]",
};

function Spans({ spans, mentions }: { spans: TextSpan[]; mentions?: ChatMention[] }) {
  return spans.map((span, i) => (
    span.style === "plain"
      ? <ChatMentionText key={i} text={span.text} mentions={mentions} />
      : span.style === "code" || span.style === "mono"
        ? <code key={i} className={SPAN[span.style]}>{span.text}</code>
        : <span key={i} className={SPAN[span.style]}><ChatMentionText text={span.text} mentions={mentions} /></span>
  ));
}

/** El texto de un mensaje con el formato de WhatsApp: negrita, listas, citas… */
export function ChatFormattedText({ text, className, mentions }: { text: string; className?: string; mentions?: ChatMention[] }) {
  const lines = parseLines(text);
  return (
    <div className={cn("min-w-0 wrap-anywhere whitespace-pre-wrap", className)}>
      {lines.map((line, i) => {
        if (line.kind === "quote") {
          return (
            <blockquote key={i} className="my-0.5 border-l-[3px] border-primary/60 pl-2.5 text-foreground/80">
              <Spans spans={line.spans} mentions={mentions} />
            </blockquote>
          );
        }
        if (line.marker) {
          return (
            <div key={i} className="flex gap-2">
              <span aria-hidden="true" className="min-w-3.5 shrink-0 text-right text-muted-foreground">{line.marker}</span>
              <span className="min-w-0"><Spans spans={line.spans} mentions={mentions} /></span>
            </div>
          );
        }
        return <div key={i}>{line.spans.length ? <Spans spans={line.spans} mentions={mentions} /> : "\u00a0"}</div>;
      })}
    </div>
  );
}
