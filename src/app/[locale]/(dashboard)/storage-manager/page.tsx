import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import PageContent from "./page-content";

// Folder and filter state live in search params, read on the client
export const instant = false;

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("storage_manager.title", {}, locale),
  };
}

export default function Page() {
  return <PageContent />;
}
