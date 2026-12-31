import { redirect } from "next/navigation";

/** Dirección anterior de la edición. */
export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  redirect(`/${locale}/sermons/${id}/edit`);
}
