import { ChordSegment } from "../../utils/chordpro";

export function ChordProLine({ segments }: { segments: ChordSegment[] }) {
  return (
    <div className="flex flex-wrap items-end gap-y-1">
      {segments.map((seg, sIdx) => (
        <span key={sIdx} className="inline-flex flex-col">
          <span className="min-h-4 pr-1.5 text-xs font-bold text-primary">{seg.chord ?? " "}</span>
          <span className="whitespace-pre">{seg.lyric || " "}</span>
        </span>
      ))}
    </div>
  );
}
