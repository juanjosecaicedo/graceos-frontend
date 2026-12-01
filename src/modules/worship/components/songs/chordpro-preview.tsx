"use client";

import { useMemo } from "react";
import { parseChordPro } from "../../utils/chordpro";

interface Props {
  content: string;
  emptyText: string;
}

export function ChordProPreview({ content, emptyText }: Props) {
  const lines = useMemo(() => parseChordPro(content), [content]);

  if (!content.trim()) {
    return <p className="py-6 text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <div className="space-y-3 font-mono text-sm leading-relaxed">
      {lines.map((line, idx) => {
        if (line.type === "empty") return <div key={idx} className="h-2" />;
        if (line.type === "section") {
          return (
            <p
              key={idx}
              className="pt-2 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {line.section}
            </p>
          );
        }
        return (
          <div key={idx} className="flex flex-wrap items-end gap-y-1">
            {(line.segments ?? []).map((seg, sIdx) => (
              <span key={sIdx} className="inline-flex flex-col">
                <span className="min-h-4 pr-1.5 text-xs font-bold text-primary">
                  {seg.chord ?? "\u00A0"}
                </span>
                <span className="whitespace-pre">{seg.lyric || "\u00A0"}</span>
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}
