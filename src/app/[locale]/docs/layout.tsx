import { Suspense, type ReactNode } from "react";
import {
  getAllDocNavItems,
  getDocSearchItems,
} from "@/modules/docs/lib/docs-loader";
import { DocsHeader } from "@/modules/docs/components/DocsHeader";
import { DocsSidebar } from "@/modules/docs/components/DocsSidebar";

interface DocsLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

async function DocsLayoutShell({ children, params }: DocsLayoutProps) {
  const { locale } = await params;
  const [navItems, searchItems] = await Promise.all([
    getAllDocNavItems(locale),
    getDocSearchItems(locale),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <DocsHeader navItems={navItems} searchItems={searchItems} />
      <div className="mx-auto flex w-full max-w-screen-2xl flex-1">
        <aside className="hidden w-64 shrink-0 border-r md:block">
          <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
            <DocsSidebar items={navItems} />
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DocsLayout({ children, params }: DocsLayoutProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <DocsLayoutShell params={params}>{children}</DocsLayoutShell>
    </Suspense>
  );
}
