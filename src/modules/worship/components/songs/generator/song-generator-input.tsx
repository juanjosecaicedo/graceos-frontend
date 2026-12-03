"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipSongAnalysis } from "../../../hooks/useWorshipSongAnalysis";
import { WorshipSongAnalysis } from "../../../types";
import { createSongGeneratorSchema, SONG_GENERATOR_EXTENSIONS, SongGeneratorValues } from "../../../validations";

interface Props {
  churchId: number;
  onCancel: () => void;
  onAnalyzed: (song: WorshipSongAnalysis) => void;
}

const ACCEPT = SONG_GENERATOR_EXTENSIONS.map((ext) => `.${ext}`).join(",");

export function SongGeneratorInput({ churchId, onCancel, onAnalyzed }: Props) {
  const { t } = useTranslation();
  const analyze = useWorshipSongAnalysis();
  const form = useForm<SongGeneratorValues>({
    resolver: zodResolver(createSongGeneratorSchema(t)),
    defaultValues: { mode: "text", text: "", file: null },
  });

  const submit = form.handleSubmit(async ({ mode, text, file }) => {
    const input = mode === "file" && file ? { churchId, file } : { churchId, text };
    const result = await analyze.mutateAsync(input);
    onAnalyzed(result.data);
  });

  return (
    <form onSubmit={submit} className="space-y-4">
      <Controller name="mode" control={form.control} render={({ field }) => (
        <Tabs value={field.value} onValueChange={field.onChange}>
          <TabsList>
            <TabsTrigger value="text">{t("worship.songs.generator.paste")}</TabsTrigger>
            <TabsTrigger value="file">{t("worship.songs.generator.upload")}</TabsTrigger>
          </TabsList>
          <TabsContent value="text" className="pt-2">
            <Controller name="text" control={form.control} render={({ field: text, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel className="sr-only">{t("worship.songs.generator.paste")}</FieldLabel>
                <Textarea
                  {...text}
                  rows={14}
                  spellCheck={false}
                  className="max-h-[50vh] font-mono text-sm"
                  placeholder={t("worship.songs.generator.text_placeholder")}
                />
                <FieldDescription>{t("worship.songs.generator.text_help")}</FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
          </TabsContent>
          <TabsContent value="file" className="pt-2">
            <Controller name="file" control={form.control} render={({ field: file, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("worship.songs.generator.file")}</FieldLabel>
                <Input type="file" accept={ACCEPT} onChange={(e) => file.onChange(e.target.files?.[0] ?? null)} />
                <FieldDescription>{t("worship.songs.generator.file_help")}</FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
          </TabsContent>
        </Tabs>
      )} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>{t("worship.common.cancel")}</Button>
        <Button type="submit" disabled={analyze.isPending}>
          {analyze.isPending && <Loader2 className="mr-1.5 size-4 animate-spin" />}
          {t(analyze.isPending ? "worship.songs.generator.analyzing" : "worship.songs.generator.analyze")}
        </Button>
      </DialogFooter>
    </form>
  );
}
