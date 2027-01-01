import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { __ } from "@/lib/i18n";
import PageContent from "./page-content";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: await __("eventCollections.delivery.title", {}, locale) };
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-xl" />}>
      <PageContent />
    </Suspense>
  );
}
