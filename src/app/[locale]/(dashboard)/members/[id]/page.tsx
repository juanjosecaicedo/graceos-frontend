import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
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
    title: await __("members.detail.title", {}, locale),
  };
}

async function DynamicMarker() {
  await connection();
  return null;
}

export default function Page({ params }: PageProps) {
  return (
    <>
      <PageContent params={params} />
      <Suspense>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
