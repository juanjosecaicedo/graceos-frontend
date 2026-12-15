"use client";

import Link from "next/link";
import { useTranslation } from "@/context/i18n-context";
import { DOC_START_HERE } from "@/modules/docs/config/docs-categories";
import type { DocNavItem } from "@/modules/docs/types";

export function DocsStartHere({ items }: { items: DocNavItem[] }) {
  const { locale, t } = useTranslation();
  const steps = DOC_START_HERE.map((step) => ({ ...step, item: items.find((i) => i.slug === step.slug) }))
    .filter((step) => step.item?.available);

  if (steps.length === 0) return null;

  return (
    <section aria-labelledby="docs-start-here" className="flex flex-col gap-3">
      <h2 id="docs-start-here" className="text-lg font-semibold">{t("docs.home.start_here")}</h2>
      <ol className="grid gap-3 md:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.slug}>
            <Link
              href={`/${locale}/docs/${step.slug}`}
              className="flex h-full gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {index + 1}
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-semibold">{t(`docs.home.start.${step.key}`)}</span>
                <span className="text-sm text-muted-foreground">{step.item?.title}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
