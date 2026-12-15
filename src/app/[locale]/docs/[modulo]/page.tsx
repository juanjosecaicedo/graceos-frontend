import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import {
  getAllDocNavItems,
  getDocBySlug,
} from "@/modules/docs/lib/docs-loader";
import { mdxComponents } from "@/modules/docs/components/mdx-components";
import { DocsArticleHeader } from "@/modules/docs/components/article/DocsArticleHeader";
import { DocsMobileToc } from "@/modules/docs/components/article/DocsMobileToc";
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
        <DocsArticleHeader slug={modulo} frontmatter={doc.frontmatter} />
        <DocsMobileToc headings={doc.headings} />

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
