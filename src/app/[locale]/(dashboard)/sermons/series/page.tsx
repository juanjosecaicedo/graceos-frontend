import { redirect } from "next/navigation";

/** Las series son una pestaña; aquí se llega al cambiar de sede mientras se edita una. */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale}/sermons?tab=series`);
}
