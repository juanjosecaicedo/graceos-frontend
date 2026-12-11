"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchWorldData, WordSearchWorldResource } from "../../types";
import { WorldFormValues, createWorldSchema } from "../../validations";
import { WorldFields } from "./world-fields";

interface Props {
  initialData?: WordSearchWorldResource;
  /** Stars suggested to enter the world; a new world starts with them. */
  suggestedStars?: number;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (data: WordSearchWorldData) => Promise<void>;
}

const toValues = (world?: WordSearchWorldResource, suggested?: number): WorldFormValues => ({
  title: world?.attributes.title ?? "",
  description: world?.attributes.description ?? "",
  reference: world?.attributes.reference ?? "",
  stars_required: world?.attributes.stars_required ?? suggested ?? 0,
  status: world?.attributes.status ?? "draft",
});

/** Title, passage, stars to enter and status of a world. */
export function WorldForm({ initialData, suggestedStars, isPending, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const form = useForm<WorldFormValues>({ resolver: zodResolver(createWorldSchema(t)), defaultValues: toValues(initialData, suggestedStars) });

  const submit = (v: WorldFormValues) => onSubmit({
    ...v,
    description: v.description || null,
    reference: v.reference || null,
  });

  return (
    <Card>
      <CardContent>
        <form onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-6">
          <WorldFields form={form} suggestedStars={suggestedStars ?? initialData?.attributes.suggested_stars_required} />
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={isPending}>
              {initialData ? t("word_search.form.save_world") : t("word_search.form.create_world")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
