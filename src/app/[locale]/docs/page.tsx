import { Suspense } from "react";
import { getAllDocNavItems } from "@/modules/docs/lib/docs-loader";
import { DocsHome } from "@/modules/docs/components/home/DocsHome";

interface DocsHomePageProps {
  params: Promise<{ locale: string }>;
}

async function DocsHomeContent({ params }: DocsHomePageProps) {
  const { locale } = await params;
  const navItems = await getAllDocNavItems(locale);
  return <DocsHome items={navItems} />;
}

export default function DocsHomePage({ params }: DocsHomePageProps) {
  return (
    <Suspense fallback={<div className="max-w-5xl py-8" />}>
      <DocsHomeContent params={params} />
    </Suspense>
  );
}
