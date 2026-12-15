"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import type { DocHeading } from "@/modules/docs/types";

interface DocsTocProps {
  headings: DocHeading[];
}

export function DocsToc({ headings }: DocsTocProps) {
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0 }
    );

    for (const heading of headings) {
      const el = document.getElementById(heading.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) {
    return null;
  }

  const handleClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    setActiveId(id);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <aside
      aria-label={t("docs.toc.title")}
      className="hidden lg:block w-56 shrink-0"
    >
      <div className="sticky top-20 space-y-2.5 text-sm">
        <p className="font-semibold text-foreground">{t("docs.toc.title")}</p>
        <ul className="space-y-1 border-l border-border">
          {headings.map((heading) => {
            const isActive = activeId === heading.id;
            return (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(event) => handleClick(event, heading.id)}
                  className={cn(
                    "-ml-px block border-l-2 py-1 text-xs leading-relaxed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    heading.level === 3 ? "pl-6" : "pl-3",
                    isActive
                      ? "border-primary font-medium text-primary"
                      : "border-transparent text-muted-foreground hover:border-muted-foreground/40 hover:text-foreground"
                  )}
                >
                  {heading.text}
                </a>
              </li>
            );
          })}
        </ul>
        <a href="#" className="inline-block pt-2 text-xs text-muted-foreground hover:text-foreground">
          {t("docs.toc.back_to_top")}
        </a>
      </div>
    </aside>
  );
}
