"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarDays, MessageSquare, Pencil, Send, Trash2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { AlertConfirm } from "@/components/alert-confirm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { openSubjectConversation } from "@/modules/chat/api/chatSubjectApi";
import { chatKeys } from "@/modules/chat/types/chat-keys";
import { WorshipPlanResource } from "../../types";
import { formatWorshipDateTime } from "../../utils/date";
import { PlanStatusBadge } from "../shared/worship-status-badge";
import { PlanEditDialog } from "./plan-edit-dialog";

interface Props {
  plan: WorshipPlanResource;
  canManage: boolean;
  onUpdate: (values: { title: string; notes?: string | null }) => Promise<void>;
  onPublish: () => Promise<void>;
  onDelete: () => Promise<void>;
  isBusy: boolean;
}

export function PlanDetailHeader({ plan, canManage, onUpdate, onPublish, onDelete, isBusy }: Props) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);
  const attrs = plan.attributes;

  const handleChat = async () => {
    setOpeningChat(true);
    try {
      const conv = await openSubjectConversation("worship_plan", Number(plan.id));
      await queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
      const convId = conv?.id;
      router.push(convId ? `/${locale}/chat?conversation=${convId}` : `/${locale}/chat`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("worship.plans.chat_error"));
    } finally {
      setOpeningChat(false);
    }
  };

  return (
    <Card>
      <CardContent className="flex flex-wrap items-start justify-between gap-4 pt-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold">{attrs.title}</h2>
            <PlanStatusBadge status={attrs.status} />
          </div>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="size-4" />
            {formatWorshipDateTime(attrs.starts_at, locale)}
            {attrs.published_by && ` · ${t("worship.plans.published_by", { name: attrs.published_by })}`}
          </p>
          {attrs.notes && <p className="max-w-2xl text-sm text-muted-foreground">{attrs.notes}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleChat} disabled={openingChat}>
            <MessageSquare className="mr-1.5 size-4" />{t("worship.plans.actions.open_chat")}
          </Button>
          {canManage && (
            <>
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="mr-1.5 size-4" />{t("worship.common.edit")}
              </Button>
              {attrs.status === "draft" && (
                <Button size="sm" onClick={onPublish} disabled={isBusy}>
                  <Send className="mr-1.5 size-4" />{t("worship.plans.actions.publish")}
                </Button>
              )}
              <Button variant="destructive" size="sm" onClick={() => setConfirmDelete(true)} disabled={isBusy}>
                <Trash2 className="mr-1.5 size-4" />{t("worship.common.delete")}
              </Button>
            </>
          )}
        </div>
      </CardContent>
      <PlanEditDialog
        open={editOpen} title={attrs.title} notes={attrs.notes} isSaving={isBusy}
        onClose={() => setEditOpen(false)}
        onSave={async (vals) => { await onUpdate(vals); setEditOpen(false); }}
      />
      <AlertConfirm
        open={confirmDelete} title={t("worship.plans.delete.title")} message={t("worship.plans.delete.message")}
        confirmText={t("worship.common.delete")} cancelText={t("worship.common.cancel")}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => { setConfirmDelete(false); await onDelete(); }}
      />
    </Card>
  );
}
