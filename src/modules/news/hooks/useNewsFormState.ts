"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { buildNewsSchema, type NewsFormData } from "@/modules/news/validations";
import { NewsAttributes } from "@/modules/news/types";
import { useNewsMutations } from "@/modules/news/hooks/useNewsMutations";
import { useTranslation } from "@/context/i18n-context";
import { type PickedFile } from "@/components/file-picker";
import { type RichTextEditorRef } from "@/components/rich-editor/rich-text-editor";

interface UseNewsFormStateProps {
  mode: "create" | "edit";
  initial_data?: NewsAttributes & { id?: string };
  id?: string;
}

export function useNewsFormState({ mode, initial_data, id }: UseNewsFormStateProps) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { create, update } = useNewsMutations();
  const editorRef = useRef<RichTextEditorRef | null>(null);

  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(() => {
    const resource = initial_data?.file?.data;
    if (!resource) return null;
    return {
      id: Number(resource.id),
      name: resource.attributes.name,
      original_name: resource.attributes.original_name,
      file_type: resource.attributes.file_type,
      file_extension: resource.attributes.file_extension,
      size: resource.attributes.size,
      url: resource.attributes.url,
    };
  });

  const form = useForm<NewsFormData>({
    resolver: zodResolver(buildNewsSchema(locale === "en" ? "en" : "es")) as Resolver<NewsFormData>,
    defaultValues: {
      title: initial_data?.title ?? "",
      content: initial_data?.content ?? "",
      category: (initial_data?.category as NewsFormData["category"]) ?? "announcement",
      status: initial_data?.status === "archived" ? "draft" : (initial_data?.status ?? "draft"),
      published_at: initial_data?.published_at ?? null,
      church_id: initial_data?.church_id ?? null,
      file_id: initial_data?.file_id ?? null,
      notification_recipients: initial_data?.notification_recipients ?? { mode: "all" },
    },
  });

  const handleEditorReady = (methods: RichTextEditorRef) => {
    if (initial_data?.content) {
      methods.injectHTML(initial_data.content);
    }
  };

  const onSubmit = async (data: NewsFormData) => {
    if (mode === "create") {
      await create.mutateAsync(data);
    } else {
      await update.mutateAsync({ id: id!, ...data });
    }
    router.push(`/${locale}/news`);
    router.refresh();
  };

  return {
    t,
    form,
    selectedFile,
    setSelectedFile,
    editorRef,
    handleEditorReady,
    onSubmit,
  };
}

