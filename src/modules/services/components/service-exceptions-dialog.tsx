"use client";

import { useMemo, useState } from "react";
import { CalendarOff, Plus } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { normalizeServiceException } from "../api-client/service-exceptions";
import { useServiceExceptionMutations, useServiceExceptions } from "../hooks/use-service-exceptions";
import { CreateServiceExceptionPayload, ServiceExceptionAttributes, ServiceResource } from "../types";
import { ServiceExceptionForm } from "./service-exception-form";
import { ServiceExceptionListItem } from "./service-exception-list-item";

interface ServiceExceptionsDialogProps {
  service: ServiceResource | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ServiceExceptionsDialog({ service, open, onOpenChange }: ServiceExceptionsDialogProps) {
  const { t } = useTranslation();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<(ServiceExceptionAttributes & { id?: string | number }) | null>(null);

  const { data, isLoading } = useServiceExceptions(
    { service_id: service ? Number(service.id) : undefined, church_id: service?.attributes.church_id, perPage: 50 },
    { enabled: open && Boolean(service) },
  );
  const { create, update, destroy, isLoading: isMutating } = useServiceExceptionMutations();

  const items = useMemo(() => {
    const raw = data?.data ?? service?.attributes.upcoming_exceptions ?? [];
    return raw.map(normalizeServiceException);
  }, [data?.data, service?.attributes.upcoming_exceptions]);

  if (!service) return null;

  const handleSave = async (payload: CreateServiceExceptionPayload, editId?: string | number) => {
    if (editId) await update.mutateAsync({ id: editId, ...payload });
    else await create.mutateAsync(payload);
    setIsFormOpen(false);
    setEditingItem(null);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { setIsFormOpen(false); setEditingItem(null); onOpenChange(next); }}>
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarOff className="size-4 text-amber-500" />
            {t("services.exceptions.dialog_title", { name: service.attributes.name })}
          </DialogTitle>
          <DialogDescription>
            {t("services.exceptions.dialog_description")}
          </DialogDescription>
        </DialogHeader>
        {isFormOpen ? (
          <ServiceExceptionForm
            service={service} initialData={editingItem} isSubmitting={isMutating}
            onSubmit={handleSave} onCancel={() => { setIsFormOpen(false); setEditingItem(null); }}
          />
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {t("services.exceptions.count_label", { count: items.length })}
              </span>
              <Button size="sm" onClick={() => { setEditingItem(null); setIsFormOpen(true); }}>
                <Plus className="mr-1.5 size-3.5" /> {t("services.exceptions.new_button")}
              </Button>
            </div>
            {isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">{t("services.exceptions.loading")}</p>
            ) : items.length === 0 ? (
              <p className="rounded-lg border border-dashed py-6 text-center text-sm text-muted-foreground">
                {t("services.exceptions.empty")}
              </p>
            ) : (
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <ServiceExceptionListItem
                    key={item.id ?? `${item.exception_date}-${idx}`} item={item}
                    onEdit={(it) => { setEditingItem(it); setIsFormOpen(true); }}
                    onDelete={(id) => destroy.mutate(id)} isDeleting={destroy.isPending}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
