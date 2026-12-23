import Link from "next/link";
import { __ } from "@/lib/i18n";

const APP_NAME = process.env.NEXT_APP_NAME || "GraceOS";

export async function PublicNewsShell({ locale, children }: { locale: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4">
          <span className="font-semibold">{APP_NAME}</span>
          <Link href={`/${locale}/noticias`} className="rounded-md py-2 font-medium text-primary hover:underline">
            {await __("news.public.title", {}, locale)}
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">{children}</main>
    </div>
  );
}
