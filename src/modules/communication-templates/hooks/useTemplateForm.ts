"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "@/context/i18n-context";
import {
  CommunicationTemplateFormData,
  buildCommunicationTemplatesSchema,
} from "@/modules/communication-templates/validations";
import type { CommunicationTemplateResource } from "../types";
import {
  useCommunicationTemplateKeys,
  useEntityTypes,
} from "./useCommunicationTemplatesQueries";
import { useCommunicationTemplatesMutations } from "./useCommunicationTemplatesMutations";

interface UseTemplateFormParams {
  mode: "create" | "edit";
  initialData?: CommunicationTemplateResource;
}

export function useTemplateForm({ mode, initialData }: UseTemplateFormParams) {
  const router = useRouter();
  const { t } = useTranslation();
  const { create, update } = useCommunicationTemplatesMutations();
  const attrs = mode === "edit" ? initialData?.attributes : undefined;

  const form = useForm<CommunicationTemplateFormData>({
    resolver: zodResolver(buildCommunicationTemplatesSchema(t)),
    defaultValues: {
      name: attrs?.name ?? "",
      type: attrs?.type ?? "email",
      subject: attrs?.subject ?? "",
      content: attrs?.content ?? "",
      entity_type: attrs?.entity_type ?? "",
      locale: attrs?.locale ?? "es",
      key: attrs?.key ?? "",
      church_id: attrs?.church_id ?? undefined,
    },
  });

  const { data: entityTypesData } = useEntityTypes();
  const entityTypes = useMemo(() => entityTypesData?.data ?? [], [entityTypesData]);
  const { data: templateKeysData } = useCommunicationTemplateKeys();
  const templateKeys = useMemo(() => templateKeysData?.data ?? [], [templateKeysData]);

  const entity_type = useWatch({ control: form.control, name: "entity_type" });
  const isWhatsapp = useWatch({ control: form.control, name: "type" }) === "whatsapp";
  const watchedKey = useWatch({ control: form.control, name: "key" });

  useEffect(() => {
    if (!watchedKey) {
      form.setValue("entity_type", "");
      return;
    }
    const match = templateKeys.find((item) => item.key === watchedKey);
    if (match) form.setValue("entity_type", match.entity_type);
  }, [watchedKey, templateKeys, form]);

  const handleSubmit = async (data: CommunicationTemplateFormData) => {
    try {
      if (mode === "edit" && initialData) {
        await update.mutateAsync({ id: initialData.id, ...data });
      } else {
        await create.mutateAsync(data);
      }
      router.push("/communication-templates");
    } catch {
      // errors already handled by mutation's onError (toast)
    }
  };

  return {
    form,
    entityTypes,
    templateKeys,
    entity_type,
    isWhatsapp,
    initialContent: attrs?.content,
    isPending: create.isPending || update.isPending,
    handleSubmit,
    handleCancel: () => router.push("/communication-templates"),
  };
}

