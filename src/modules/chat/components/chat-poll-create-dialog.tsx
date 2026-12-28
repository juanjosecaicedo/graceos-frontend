"use client";

import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { ChatPollOptionsField } from "./chat-poll-options-field";
import { useCreatePoll } from "../hooks/useCreatePoll";
import { createPollSchema, type PollFormValues } from "../validations/poll";

interface Props {
  conversationId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const EMPTY: PollFormValues = { question: "", options: [{ text: "" }, { text: "" }], allows_multiple: false };

/** Nueva encuesta: pregunta, de 2 a 12 opciones y si se puede elegir más de una. */
export function ChatPollCreateDialog({ conversationId, open, onOpenChange }: Props) {
  const { t } = useTranslation();
  const create = useCreatePoll(conversationId);
  const form = useForm<PollFormValues>({ resolver: zodResolver(createPollSchema(t)), defaultValues: EMPTY });
  const options = useFieldArray({ control: form.control, name: "options" });

  const submit = form.handleSubmit(async (values) => {
    await create.mutateAsync({
      question: values.question,
      options: values.options.map((o) => o.text).filter(Boolean),
      allows_multiple: values.allows_multiple,
    });
    form.reset(EMPTY);
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader><DialogTitle>{t("chat.poll.new")}</DialogTitle></DialogHeader>
        <form id="chat-poll-form" onSubmit={submit}>
          <FieldGroup className="gap-5">
            <Controller control={form.control} name="question" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="poll-question">{t("chat.poll.question")}</FieldLabel>
                <Input id="poll-question" {...field} placeholder={t("chat.poll.question_placeholder")} autoFocus />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
            <ChatPollOptionsField form={form} options={options} />
            <Controller control={form.control} name="allows_multiple" render={({ field }) => (
              <Field orientation="horizontal" className="justify-between rounded-xl border p-3">
                <div>
                  <FieldLabel htmlFor="poll-multiple">{t("chat.poll.allow_multiple")}</FieldLabel>
                  <FieldDescription>{t("chat.poll.allow_multiple_help")}</FieldDescription>
                </div>
                <Switch id="poll-multiple" checked={field.value} onCheckedChange={field.onChange} />
              </Field>
            )} />
            <FieldDescription>{t("chat.poll.public_votes")}</FieldDescription>
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("common.cancel")}</Button>
          <Button type="submit" form="chat-poll-form" disabled={create.isPending}>{t("chat.poll.send")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
