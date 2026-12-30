"use client";

import { useState } from "react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { Gathering } from "../../types/gatherings";
import { VisitorDialog } from "./visitor-dialog";

export function NoMatch({ search, gathering, canRegister, onRegistered }: {
  search: string;
  gathering: Gathering;
  canRegister: boolean;
  onRegistered: (id: number) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="flex-1 basis-56 text-muted-foreground">{t(search ? "attendances.take.no_match" : "attendances.take.empty")}</p>
      {search && canRegister && (
        <PermissionGuard permissions={[PERMISSIONS.MEMBERS.CREATE]}>
          <Button variant="outline" className="h-11 sm:h-10" onClick={() => setOpen(true)}>{t("attendances.visitor.open")}</Button>
          {open && <VisitorDialog name={search} gathering={gathering} onClose={() => setOpen(false)} onRegistered={onRegistered} />}
        </PermissionGuard>
      )}
    </div>
  );
}
