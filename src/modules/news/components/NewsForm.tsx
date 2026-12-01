"use client";

import { NewsAttributes } from "@/modules/news/types";
import { useNewsFormState } from "../hooks/useNewsFormState";
import { NewsFormMainFields } from "./news-form-main-fields";
import { NewsFormMetaFields } from "./news-form-meta-fields";
import { NewsFormEditorFields } from "./news-form-editor-fields";

interface NewsFormProps {
  mode: "create" | "edit";
  initial_data?: NewsAttributes & { id?: string };
  id?: string;
}

export function NewsForm({ mode, initial_data, id }: NewsFormProps) {
  const state = useNewsFormState({ mode, initial_data, id });

  return (
    <form onSubmit={state.form.handleSubmit(state.onSubmit)} className="space-y-6">
      <NewsFormMainFields form={state.form} />
      <NewsFormMetaFields form={state.form} />
      <NewsFormEditorFields
        form={state.form}
        selectedFile={state.selectedFile}
        onFileChange={state.setSelectedFile}
        editorRef={state.editorRef}
        onEditorReady={state.handleEditorReady}
        mode={mode}
      />
    </form>
  );
}
