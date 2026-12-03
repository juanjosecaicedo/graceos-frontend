import { ReactNode } from "react";
import { StickyNote } from "lucide-react";
import { cn } from "@/lib/utils";
import { sectionAbbr } from "../../utils/song-section-abbr";

interface Props {
  name: string;
  repeat?: number;
  note?: string;
  /** The part being played or read: drawn in the active (green) color. */
  active?: boolean;
  /** Position in the song's structure, for jumping to it and following the reader. */
  partIndex: number;
  children: ReactNode;
}

/** A section inside a rounded border, its name in a pill sitting on the top edge. */
export function SongSectionCard({ name, repeat = 1, note, active = false, partIndex, children }: Props) {
  return (
    <section
      id={`song-part-${partIndex}`}
      data-song-part={partIndex}
      aria-label={name}
      className={cn(
        "relative scroll-mt-28 rounded-2xl border px-4 pb-3 pt-8 transition-colors",
        active && "border-primary",
      )}
    >
      <div
        className={cn(
          "absolute -top-4 left-3 inline-flex h-8 items-center gap-2 rounded-full border bg-background pl-1 pr-3 font-sans",
          active && "border-primary bg-primary/10 text-primary",
        )}
      >
        <span
          className={cn(
            "grid size-6 place-items-center rounded-full border-[1.5px] border-foreground text-[10px] font-bold",
            active && "border-primary",
          )}
          aria-hidden
        >
          {sectionAbbr(name)}
        </span>
        <span className="text-sm font-semibold">{name}</span>
        {repeat > 1 && (
          <span className="rounded bg-foreground px-1.5 text-[11px] font-bold leading-[18px] text-background">×{repeat}</span>
        )}
      </div>
      {note && (
        <p className="mb-2 flex items-center gap-1.5 font-sans text-sm italic text-muted-foreground">
          <StickyNote className="size-3.5 shrink-0" aria-hidden />
          {note}
        </p>
      )}
      <div className="space-y-3">{children}</div>
    </section>
  );
}
