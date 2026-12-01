import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import PageContent from "./page-content";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("volunteering.opportunities.detail_title", {}, locale),
  };
}

export default function Page({ params }: PageProps) {
  return <PageContent params={params} />;
}
