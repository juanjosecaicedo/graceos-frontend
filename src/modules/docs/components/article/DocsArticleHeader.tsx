"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { DOC_APP_PATHS } from "@/modules/docs/config/docs-categories";
import { DocBadge } from "@/modules/docs/components/DocBadge";
import type { DocFrontmatter } from "@/modules/docs/types";

export function DocsArticleHeader({ slug, frontmatter }: { slug: string; frontmatter: DocFrontmatter }) {
  const { locale, t } = useTranslation();
  const appPath = DOC_APP_PATHS[slug];
  const roles = frontmatter.roles ?? [];

  return (
    <header className="mb-8 flex flex-col gap-3 border-b pb-6">
      <nav aria-label={t("docs.article.breadcrumb")} className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href={`/${locale}/docs`} className="hover:text-foreground">{t("docs.article.docs")}</Link>
        <ChevronRight className="size-3.5" />
        <span>{t(`docs.categories.${frontmatter.category}`)}</span>
      </nav>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{frontmatter.title}</h1>
        {frontmatter.status !== "estable" && <DocBadge status={frontmatter.status} />}
      </div>
      <p className="text-lg text-muted-foreground">{frontmatter.description}</p>
      {(appPath || roles.length > 0) && (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {appPath && (
            <Button asChild variant="outline" size="sm" className="border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary">
              <Link href={`/${locale}${appPath}`}>
                {t("docs.article.open_in_app", { module: frontmatter.title })}
                <ArrowUpRight data-icon="inline-end" />
              </Link>
            </Button>
          )}
          {roles.length > 0 && (
            <span className="text-sm text-muted-foreground">
              {t("docs.article.for_roles")} <span className="font-medium text-foreground">{roles.join(", ")}</span>
            </span>
          )}
        </div>
      )}
    </header>
  );
}
