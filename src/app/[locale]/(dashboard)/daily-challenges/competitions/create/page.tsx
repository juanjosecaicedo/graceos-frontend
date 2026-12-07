import { Suspense } from "react";
import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import PageContent from "./page-content";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("daily_challenges.competitions.create.title", {}, locale),
  };
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-[640px] w-full rounded-xl" />}>
      <PageContent />
    </Suspense>
  );
}
