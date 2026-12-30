import { Suspense } from "react";
import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import SpiritualTrackingLoading from "./loading";
import PageContent from "./page-content";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("spiritual_tracking_page.title", {}, locale),
  };
}

export default function Page() {
  return (
    <Suspense fallback={<SpiritualTrackingLoading />}>
      <PageContent />
    </Suspense>
  );
}
