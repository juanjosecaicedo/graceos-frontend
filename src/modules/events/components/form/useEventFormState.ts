"use client";

import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { getEventSchema, type EventFormData } from "@/modules/events/validations";
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations";
import { useTranslation } from "@/context/i18n-context";
import { filesApi } from "@/modules/storage-manager/api/files";
import type { FileResource } from "@/modules/storage-manager/types/files";
import type { PickedFile } from "@/components/file-picker";
import type { RichTextEditorRef } from "@/components/rich-editor/rich-text-editor";
import { buildEventDefaultValues, buildEventPayload } from "./eventFormDefaults";
import type { EventFormProps } from "./eventFormTypes";

export function useEventFormState(props: EventFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const { createEvent, updateEvent } = useEventsMutations();

  const { data: fileData } = useQuery({
    queryKey: ["files", "detail", props.initial_data?.file_id],
    queryFn: () => filesApi.get(props.initial_data!.file_id!) as Promise<{ data: FileResource }>,
    enabled: !!props.initial_data?.file_id,
  });

  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [hydratedFileId, setHydratedFileId] = useState<number | undefined>();
  const initialFile = fileData?.data;

  if (initialFile && Number(initialFile.id) !== hydratedFileId) {
    setHydratedFileId(Number(initialFile.id));
    setSelectedFile({
      id: Number(initialFile.id),
      name: initialFile.attributes.name,
      original_name: initialFile.attributes.original_name,
      file_type: initialFile.attributes.file_type,
      file_extension: initialFile.attributes.file_extension,
      size: initialFile.attributes.size,
      url: initialFile.attributes.url,
    });
  }

  const editorRef = useRef<RichTextEditorRef | null>(null);
  const handleEditorReady = (methods: RichTextEditorRef) => {
    if (props.initial_data?.description) methods.injectHTML(props.initial_data.description);
  };

  const defaultStart = props.mode === "create" ? props.defaultStartDate ?? searchParams.get("start_date") ?? "" : props.initial_data?.start_date ?? "";
  const defaultEnd = props.mode === "create" ? props.defaultEndDate ?? searchParams.get("end_date") ?? "" : props.initial_data?.end_date ?? "";

  const form = useForm<EventFormData>({
    resolver: zodResolver(getEventSchema(t)),
    defaultValues: buildEventDefaultValues(props.initial_data, defaultStart, defaultEnd, props.defaultChurchId, props.defaultStatus),
  });

  const watchedLocationType = useWatch({ control: form.control, name: "location_type" });
  const watchedChurchId = useWatch({ control: form.control, name: "church_id" });
  const watchedRequiresRegistration = useWatch({ control: form.control, name: "requires_registration" });
  const watchedIsPaid = useWatch({ control: form.control, name: "is_paid" });
  const watchedCurrency = useWatch({ control: form.control, name: "currency" });
  const watchedStartDate = useWatch({ control: form.control, name: "start_date" });
  const watchedRegStartDate = useWatch({ control: form.control, name: "registration_start_date" });

  const onSubmit = async (data: EventFormData) => {
    const payload = buildEventPayload(data, props.defaultStatus);
    if (props.mode === "create") {
      await createEvent.mutateAsync(payload);
    } else {
      await updateEvent.mutateAsync({ id: props.id!, ...payload });
    }
    if (props.onSuccess) return props.onSuccess();
    router.push("/events");
    router.refresh();
  };

  return {
    form, t, selectedFile, setSelectedFile, editorRef, handleEditorReady, onSubmit,
    watchedLocationType, watchedChurchId, watchedRequiresRegistration,
    watchedIsPaid, watchedCurrency, watchedStartDate, watchedRegStartDate,
  };
}
