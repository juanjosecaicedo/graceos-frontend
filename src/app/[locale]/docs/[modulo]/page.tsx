import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import {
  getAllDocNavItems,
  getDocBySlug,
} from "@/modules/docs/lib/docs-loader";
import { mdxComponents } from "@/modules/docs/components/mdx-components";
import { DocBadge } from "@/modules/docs/components/DocBadge";
import { DocsToc } from "@/modules/docs/components/DocsToc";
import { DocsPrevNext } from "@/modules/docs/components/DocsPrevNext";

interface DocModulePageProps {
  params: Promise<{ locale: string; modulo: string }>;
}

async function DocModuleContent({ params }: DocModulePageProps) {
  const { locale, modulo } = await params;
  const [doc, navItems] = await Promise.all([
    getDocBySlug(modulo, locale),
    getAllDocNavItems(locale),
  ]);

  if (!doc) {
    notFound();
  }

  const index = navItems.findIndex((item) => item.slug === modulo);
  const prev = index > 0 ? navItems[index - 1] : null;
  const next =
    index >= 0 && index < navItems.length - 1 ? navItems[index + 1] : null;

  return (
    <div className="flex gap-10">
      <article className="min-w-0 max-w-3xl flex-1">
        <header className="mb-8 space-y-3 border-b pb-6">
          <div className="flex items-center gap-3">
            <DocBadge status={doc.frontmatter.status} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            {doc.frontmatter.title}
          </h1>
          <p className="text-base text-muted-foreground">
            {doc.frontmatter.description}
          </p>
        </header>

        <div className="space-y-4">
          <MDXRemote
            source={doc.content}
            components={mdxComponents}
            options={{
              blockJS: false,
              mdxOptions: { remarkPlugins: [remarkGfm] },
            }}
          />
        </div>

        <DocsPrevNext prev={prev} next={next} />
      </article>

      <DocsToc headings={doc.headings} />
    </div>
  );
}

export default function DocModulePage({ params }: DocModulePageProps) {
  return (
    <Suspense fallback={<div className="max-w-3xl py-8" />}>
      <DocModuleContent params={params} />
    </Suspense>
  );
}
