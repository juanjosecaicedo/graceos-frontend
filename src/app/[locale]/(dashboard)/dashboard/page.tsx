import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import DashboardContent from "./components/dashboard-content";

type DashboardPageProps = {
  params: Promise<{ locale: string }>;
};
export const instant = false;
export async function generateMetadata({
  params,
}: DashboardPageProps): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("dashboard.title", {}, locale),
  };
}

export default function DashboardPage() {
  return <DashboardContent />;
}
