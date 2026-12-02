"use client";

import { useState } from "react";
import Link from "next/link";
import { FolderCog, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { SongFoldersDialog } from "./song-folders-dialog";
import { SongImportDialog } from "./song-import-dialog";

export function SongsToolbar({ churchId }: { churchId: number }) {
  const { t, locale } = useTranslation();
  const [importOpen, setImportOpen] = useState(false);
  const [foldersOpen, setFoldersOpen] = useState(false);

  return (
    <PermissionGuard permissions={[PERMISSIONS.WORSHIP.MANAGE]}>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setFoldersOpen(true)}>
          <FolderCog className="mr-1.5 size-4" />{t("worship.songs.folders.manage")}
        </Button>
        <Button variant="outline" onClick={() => setImportOpen(true)}>
          <Upload className="mr-1.5 size-4" />{t("worship.songs.import.action")}
        </Button>
        <Button asChild>
          <Link href={`/${locale}/worship/songs/create`}><Plus className="mr-1.5 size-4" />{t("worship.songs.actions.new")}</Link>
        </Button>
      </div>
      <SongImportDialog churchId={churchId} open={importOpen} onClose={() => setImportOpen(false)} />
      <SongFoldersDialog churchId={churchId} open={foldersOpen} onClose={() => setFoldersOpen(false)} />
    </PermissionGuard>
  );
}
