"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Play, Plus, Trash2 } from "lucide-react";
import { AlertConfirm } from "@/components/alert-confirm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipTemplateMutations } from "../../hooks/useWorshipTemplateMutations";
import { WorshipTemplateResource } from "../../types";
import { UseTemplateDialog } from "./use-template-dialog";

interface Props {
  churchId: number;
  templates: WorshipTemplateResource[];
  canManage: boolean;
}

export function TemplatesListCard({ churchId, templates, canManage }: Props) {
  const { t, locale } = useTranslation();
  const { deleteTemplate } = useWorshipTemplateMutations(churchId);
  const [usingTemplate, setUsingTemplate] = useState<WorshipTemplateResource | null>(null);
  const [toDelete, setToDelete] = useState<WorshipTemplateResource | null>(null);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-base">{t("worship.templates.title")}</CardTitle>
        {canManage && (
          <Button asChild size="sm">
            <Link href={`/${locale}/worship/templates/create`}>
              <Plus className="mr-1.5 size-4" />
              {t("worship.templates.actions.new")}
            </Link>
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        {templates.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {t("worship.templates.empty")}
          </p>
        ) : (
          templates.map((tpl) => {
            const a = tpl.attributes;
            return (
              <div key={tpl.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">{a.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("worship.templates.summary", {
                      moments: a.moments?.length ?? 0,
                      slots: a.slots?.length ?? 0,
                    })}
                  </p>
                </div>
                {canManage && (
                  <div className="flex items-center gap-1.5">
                    <Button size="sm" variant="outline" onClick={() => setUsingTemplate(tpl)}>
                      <Play className="mr-1 size-3.5" />
                      {t("worship.templates.actions.use")}
                    </Button>
                    <Button asChild size="icon" variant="ghost">
                      <Link href={`/${locale}/worship/templates/${tpl.id}/edit`}>
                        <Pencil className="size-4" />
                      </Link>
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => setToDelete(tpl)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </CardContent>
      <UseTemplateDialog template={usingTemplate} churchId={churchId} onClose={() => setUsingTemplate(null)} />
      <AlertConfirm
        open={Boolean(toDelete)}
        title={t("worship.templates.delete.title")}
        message={t("worship.templates.delete.message")}
        confirmText={t("worship.common.delete")}
        cancelText={t("worship.common.cancel")}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteTemplate.mutateAsync(toDelete.id);
          setToDelete(null);
        }}
      />
    </Card>
  );
}
