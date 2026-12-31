"use client";

import Link from "next/link";
import { useSermonSummary } from "../../hooks/useSermonSummary";
import type { SermonResource } from "../../types";
import { StatusBadge } from "../status-badge";

/** Listado para teléfono y tablet: cada prédica completa abre su edición. */
export function SermonCards({ sermons }: { sermons: SermonResource[] }) {
  const summarize = useSermonSummary();

  return (
    <ul className="divide-y overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 lg:hidden">
      {sermons.map((sermon) => {
        const { href, detail, date, views } = summarize(sermon);
        return (
          <li key={sermon.id}>
            <Link href={href} className="flex flex-col gap-1 px-4 py-3.5 hover:bg-muted/50">
              <span className="flex items-start gap-3">
                <span className="min-w-0 flex-1 font-semibold">{sermon.attributes.title}</span>
                <StatusBadge isPublished={sermon.attributes.is_published} />
              </span>
              <span className="text-muted-foreground">{detail}</span>
              <span className="text-muted-foreground">{date}, {views}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
