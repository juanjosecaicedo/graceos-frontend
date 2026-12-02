import { Fragment } from "react";
import { ChordSegment } from "../../utils/chordpro";

interface Props {
  segments: ChordSegment[];
  /** Chord-only line: chords stay in the text flow instead of above it. */
  inline?: boolean;
}

export function ChordProLine({ segments, inline = false }: Props) {
  if (inline) {
    return (
      <div className="whitespace-pre-wrap">
        {segments.map((seg, sIdx) => (
          <Fragment key={sIdx}>
            {seg.chord && <span className="font-bold text-primary">{seg.chord}</span>}
            <span className="text-muted-foreground">{seg.lyric}</span>
          </Fragment>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-end gap-y-1">
      {segments.map((seg, sIdx) => (
        <span key={sIdx} className="inline-flex flex-col">
          <span className="min-h-4 pr-1.5 text-xs font-bold text-primary">{seg.chord ?? " "}</span>
          <span className="whitespace-pre">{seg.lyric || " "}</span>
        </span>
      ))}
    </div>
  );
}
