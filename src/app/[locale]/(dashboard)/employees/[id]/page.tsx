import { Suspense } from "react";
import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import PageContent from "./page-content";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("employees.detail.title", {}, locale),
  };
}

export default function Page({ params }: PageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-xl" />}>
      <PageContent params={params} />
    </Suspense>
  );
}
