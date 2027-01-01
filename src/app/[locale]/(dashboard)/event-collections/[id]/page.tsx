import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { __ } from "@/lib/i18n";
import PageContent from "./page-content";

type Params = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  return { title: await __("eventCollections.detail.title", {}, locale) };
}

export default function Page({ params }: Params) {
  return (
    <Suspense fallback={<Skeleton className="h-[560px] w-full rounded-xl" />}>
      <PageContent params={params} />
    </Suspense>
  );
}
