"use client";

import Link from "next/link";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/permissions";

/** Invita a crear el primer registro cuando todavía no hay ninguno. */
export function EmptyLibrary({ title, description, action, href }: {
  title: string;
  description: string;
  action: string;
  href: string;
}) {
  return (
    <section className="flex max-w-md flex-col items-start gap-3 py-10">
      <h2 className="text-xl font-semibold tracking-tight text-balance">{title}</h2>
      <p className="text-base text-pretty text-muted-foreground">{description}</p>
      <PermissionGuard permissions={[PERMISSIONS.SERMONS.CREATE]}>
        <Button asChild className="mt-2 h-11 px-4 font-semibold"><Link href={href}>{action}</Link></Button>
      </PermissionGuard>
    </section>
  );
}
