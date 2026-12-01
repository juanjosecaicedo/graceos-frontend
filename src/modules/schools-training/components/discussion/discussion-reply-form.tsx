"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { useLessonCommentsMutations } from "../../hooks/useLessonCommentsMutations";

interface Props {
  lessonId: number;
  parentId: number;
}

/** Answer a thread as the church team; the author gets a push notification. */
export function DiscussionReplyForm({ lessonId, parentId }: Props) {
  const { t } = useTranslation();
  const { reply } = useLessonCommentsMutations();
  const schema = z.object({ body: z.string().trim().min(2, t("schools.discussion.validation.reply_min")).max(2000) });
  const form = useForm<{ body: string }>({ resolver: zodResolver(schema), defaultValues: { body: "" } });

  const submit = form.handleSubmit(async ({ body }) => {
    await reply.mutateAsync({ course_lesson_id: lessonId, parent_id: parentId, body: body.trim() }).catch(() => undefined);
    form.reset({ body: "" });
  });

  return (
    <form onSubmit={submit} className="space-y-1">
      <div className="flex items-end gap-2">
        <Textarea rows={1} {...form.register("body")} placeholder={t("schools.discussion.reply_placeholder")} className="min-h-10" aria-invalid={Boolean(form.formState.errors.body)} />
        <Button type="submit" size="icon" disabled={reply.isPending} aria-label={t("schools.discussion.reply")}>
          <Send className="size-4" />
        </Button>
      </div>
      {form.formState.errors.body && <FieldError errors={[form.formState.errors.body]} />}
    </form>
  );
}
