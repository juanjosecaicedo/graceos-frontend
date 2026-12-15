"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import type { DocHeading } from "@/modules/docs/types";

/** "On this page" for screens without the side index. */
export function DocsMobileToc({ headings }: { headings: DocHeading[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  if (headings.length === 0) return null;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="mb-6 rounded-lg border lg:hidden">
      <CollapsibleTrigger className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium">
        {t("docs.toc.title")}
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="border-t px-2 py-2 text-sm">
          {headings.map((heading) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                onClick={() => setOpen(false)}
                className={cn(
                  "block rounded-md py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground",
                  heading.level === 3 ? "pl-6 pr-2" : "px-2",
                )}
              >
                {heading.text}
              </a>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
