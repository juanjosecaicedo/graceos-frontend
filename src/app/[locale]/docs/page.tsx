import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DOC_CATEGORIES } from "@/modules/docs/config/docs-navigation";
import { getAllDocNavItems } from "@/modules/docs/lib/docs-loader";
import { DocBadge } from "@/modules/docs/components/DocBadge";

interface DocsHomePageProps {
  params: Promise<{ locale: string }>;
}

function readDict(dict: Record<string, unknown>, path: string): string {
  const value = path.split(".").reduce<unknown>(
    (acc, key) =>
      acc && typeof acc === "object"
        ? (acc as Record<string, unknown>)[key]
        : undefined,
    dict
  );
  return typeof value === "string" ? value : path;
}

async function DocsHomeContent({ params }: DocsHomePageProps) {
  const { locale } = await params;
  const [navItems, dictionary] = await Promise.all([
    getAllDocNavItems(locale),
    getDictionary(locale),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header className="space-y-2 border-b pb-6">
        <h1 className="text-3xl font-bold tracking-tight">
          {readDict(dictionary, "docs.home.welcome")}
        </h1>
        <p className="text-base text-muted-foreground">
          {readDict(dictionary, "docs.home.description")}
        </p>
      </header>

      <div className="space-y-10">
        {DOC_CATEGORIES.map((category) => {
          const items = navItems.filter((item) => item.category === category);
          if (items.length === 0) return null;

          return (
            <section key={category} className="space-y-4">
              <h2 className="text-xl font-semibold tracking-tight">
                {readDict(dictionary, `docs.categories.${category}`)}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/${locale}/docs/${item.slug}`}
                    className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Card className="h-full transition-colors group-hover:border-primary/50 group-hover:bg-muted/30">
                      <CardHeader className="gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-base">{item.title}</CardTitle>
                          <DocBadge
                            status={item.available ? item.status : "proximamente"}
                          />
                        </div>
                        <CardDescription className="line-clamp-2">
                          {item.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="mt-auto pt-0">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                          <span>{readDict(dictionary, "docs.home.read_guide")}</span>
                          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default function DocsHomePage({ params }: DocsHomePageProps) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl py-8" />}>
      <DocsHomeContent params={params} />
    </Suspense>
  );
}
