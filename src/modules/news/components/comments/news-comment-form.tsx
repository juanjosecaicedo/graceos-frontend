"use client";

import { useId } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { NewsReplyTarget } from "@/modules/news/types";
import { NewsCommentFormData, buildNewsCommentSchema } from "@/modules/news/validations/comment";
import type { NewsCommentMutations } from "../../hooks/useNewsCommentMutations";

interface NewsCommentFormProps {
  post: NewsCommentMutations["post"];
  replyTo?: NewsReplyTarget;
  onCancelReply: () => void;
}

export function NewsCommentForm({ post, replyTo, onCancelReply }: NewsCommentFormProps) {
  const { t } = useTranslation();
  const input_id = useId();
  const form = useForm<NewsCommentFormData>({
    resolver: zodResolver(buildNewsCommentSchema(t)),
    defaultValues: { body: "" },
  });

  // The text stays in the box until the server accepts it.
  const submit = ({ body }: NewsCommentFormData) =>
    post.mutate({ body, parent_id: replyTo?.id }, { onSuccess: () => { form.reset(); onCancelReply(); } });

  return (
    <form onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-2">
      {replyTo && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          {t("news.comments.replying_to", { name: replyTo.name })}
          <Button type="button" variant="ghost" size="sm" onClick={onCancelReply}>{t("news.comments.cancel")}</Button>
        </p>
      )}
      <Controller
        control={form.control}
        name="body"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={input_id} className="sr-only">{t("news.comments.placeholder")}</FieldLabel>
            <div className="flex gap-2">
              <Input
                {...field}
                id={input_id}
                autoComplete="off"
                autoFocus={Boolean(replyTo)}
                aria-invalid={fieldState.invalid}
                placeholder={t("news.comments.placeholder")}
                className="h-11 rounded-full px-4"
              />
              <Button type="submit" className="h-11 rounded-full px-5" disabled={post.isPending}>
                {t("news.comments.send")}
              </Button>
            </div>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
    </form>
  );
}
