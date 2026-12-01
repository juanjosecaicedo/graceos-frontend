import { Suspense } from "react";
import type { Metadata } from "next";
import { locale } from "next/root-params";
import { __ } from "@/lib/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import PageContent from "./page-content";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const currentLocale = await locale();

  return {
    title: await __("page_titles.schools_training_detail", {}, currentLocale),
  };
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-xl" />}>
      <PageContent />
    </Suspense>
  );
}
