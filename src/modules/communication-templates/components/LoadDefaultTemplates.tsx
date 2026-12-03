"use client";

import { useState } from "react";
import { UploadIcon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LoadDefaultTemplatesFormData,
  buildLoadDefaultTemplatesSchema,
} from "@/modules/communication-templates/validations";
import { toast } from "@/lib/toast";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { LoadDefaultTemplatesForm } from "./load-default-templates-form";

export default function LoadDefaultTemplates() {
  const { t } = useTranslation();
  const form = useForm<LoadDefaultTemplatesFormData>({
    resolver: zodResolver(buildLoadDefaultTemplatesSchema(t)),
    defaultValues: { church_id: undefined, locale: "es" },
  });

  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const onSubmit = async (data: LoadDefaultTemplatesFormData) => {
    try {
      setLoading(true);
      const response = await fetch("/api/communication-templates/load-default", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err?.message || t("communication_templates.messages.load_error"));
      }
      toast.success(t("communication_templates.messages.load_success"), {
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["communication-templates"] });
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : t("communication_templates.messages.load_error"),
        { position: "top-right" },
      );
    } finally {
      setIsDialogOpen(false);
      form.reset();
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">
          <UploadIcon data-icon="inline-start" />
          {t("communication_templates.actions.load_defaults")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex justify-center">
            <div className="mb-4 flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary border border-primary/20">
              <UploadIcon className="size-5" />
            </div>
          </div>
          <AlertDialogTitle className="text-center font-bold">
            {t("communication_templates.actions.load_defaults")}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center text-xs">
            {t("communication_templates.form.load_default_description")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <LoadDefaultTemplatesForm form={form} onSubmit={onSubmit} loading={loading} />
      </AlertDialogContent>
    </AlertDialog>
  );
}
