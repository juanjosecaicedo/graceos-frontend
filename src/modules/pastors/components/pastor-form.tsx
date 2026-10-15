"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  RichTextEditor,
  type RichTextEditorRef,
} from "@/components/rich-editor/rich-text-editor";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, User, BookOpen, IdCard, Sparkles } from "lucide-react";
import { usePastorsMutations } from "@/modules/pastors/hooks/usePastorsMutations";
import {
  PastorResource,
  PastorCreateData,
  PastorUpdateData,
  PASTORAL_ROLE_LABELS,
  PASTOR_STATUS_LABELS,
  PastoralRole,
  PastorStatus,
} from "@/modules/pastors/types";
import { useTranslation } from "@/context/i18n-context";
import MemberComboboxField from "@/components/member-field";
import ChurchComboboxField from "@/components/church-field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

interface Props {
  pastor?: PastorResource;
  mode: "create" | "edit";
}

const EMPTY_FORM: PastorCreateData = {
  member_id: 0,
  church_id: 0,
  pastoral_role: "senior_pastor",
  status: "active",
  ordination_date: "",
  ordination_church: "",
  credential_number: "",
  credential_expiry_date: "",
  bio: "",
  notes: "",
};

export function PastorForm({ pastor, mode }: Props) {
  const router = useRouter();
  const { t } = useTranslation();
  const { create, update } = usePastorsMutations();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const bioEditorRef = useRef<RichTextEditorRef | null>(null);

  const handleBioEditorReady = (methods: RichTextEditorRef) => {
    if (form.bio) methods.injectHTML(form.bio);
  };

  const [form, setForm] = useState<PastorCreateData>(() => {
    if (mode === "edit" && pastor) {
      const a = pastor.attributes;
      return {
        member_id: a.member_id,
        church_id: a.church_id ?? 0,
        pastoral_role: a.pastoral_role,
        status: a.status,
        ordination_date: a.ordination_date ?? "",
        ordination_church: a.ordination_church ?? "",
        credential_number: a.credential_number ?? "",
        credential_expiry_date: a.credential_expiry_date ?? "",
        bio: a.bio ?? "",
        notes: a.notes ?? "",
      };
    }
    return EMPTY_FORM;
  });

  const handleGenerateCredentialNumber = useCallback(() => {
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    setForm((prev) => ({ ...prev, credential_number: `CPD-${random}` }));
  }, [setForm]);

  const set = <K extends keyof PastorCreateData>(
    key: K,
    value: PastorCreateData[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      if (mode === "create") {
        await create.mutateAsync(form);
        router.push("/pastors");
      } else if (pastor) {
        const payload: PastorUpdateData = { id: pastor.id, ...form };
        await update.mutateAsync(payload);
        router.push(`/pastors/${pastor.id}`);
      }
    } catch (err) {
      const details =
        (err as { details?: { errors?: Record<string, unknown> } })?.details
          ?.errors ?? {};
      if (Object.keys(details).length > 0) {
        const flat: Record<string, string> = {};
        for (const [key, msgs] of Object.entries(details)) {
          flat[key] = Array.isArray(msgs)
            ? (msgs as string[])[0]
            : String(msgs);
        }
        setErrors(flat);
      }
    }
  };

  const isSubmitting = create.isPending || update.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4" />
            {t("pastors.form.member_section")}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="member_id">
              {t("pastors.form.member")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <MemberComboboxField
              type="openField"
              value={form.member_id || null}
              placeholder={t("pastors.form.select_member")}
              filterPastor
              disabled={mode === "edit"}
              onChange={(v) => set("member_id", v ?? 0)}
            />
            {errors.member_id && (
              <p className="text-xs text-destructive">{errors.member_id}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="church_id">
              {t("pastors.form.church")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <ChurchComboboxField
              type="openField"
              value={form.church_id || null}
              placeholder={t("pastors.form.select_church")}
              emptyMessage={t("pastors.columns.church")}
              className="w-full"
              onChange={(v) => set("church_id", v ?? 0)}
            />
            {errors.church_id && (
              <p className="text-xs text-destructive">{errors.church_id}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="h-4 w-4" />
            {t("pastors.form.role_section")}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="pastoral_role">
              {t("pastors.form.pastoral_role")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Select
              value={form.pastoral_role}
              onValueChange={(v) => set("pastoral_role", v as PastoralRole)}
            >
              <SelectTrigger id="pastoral_role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PASTORAL_ROLE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.pastoral_role && (
              <p className="text-xs text-destructive">{errors.pastoral_role}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="status">{t("pastors.form.status_label")}</Label>
            <Select
              value={form.status ?? "active"}
              onValueChange={(v) => set("status", v as PastorStatus)}
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PASTOR_STATUS_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <IdCard className="h-4 w-4" />
            {t("pastors.form.ordination_section")}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="ordination_date">
              {t("pastors.form.ordination_date")}
            </Label>
            <Input
              id="ordination_date"
              type="date"
              value={form.ordination_date ?? ""}
              onChange={(e) => set("ordination_date", e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ordination_church">
              {t("pastors.form.ordination_church")}
            </Label>
            <Input
              id="ordination_church"
              value={form.ordination_church ?? ""}
              onChange={(e) => set("ordination_church", e.target.value)}
              placeholder={t("pastors.form.ordination_church_placeholder")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="credential_number">
              {t("pastors.form.credential_number")}
            </Label>
            <InputGroup className="pl-1">
              <InputGroupInput
                id="credential_number"
                value={form.credential_number ?? ""}
                onChange={(e) => set("credential_number", e.target.value)}
                placeholder={t("pastors.form.credential_number_placeholder")}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  aria-label="generate"
                  size="icon-xs"
                  title={t("common.generate")}
                  onClick={handleGenerateCredentialNumber}
                >
                  <Sparkles />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="credential_expiry_date">
              {t("pastors.form.credential_expiry")}
            </Label>
            <Input
              id="credential_expiry_date"
              type="date"
              value={form.credential_expiry_date ?? ""}
              onChange={(e) => set("credential_expiry_date", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t("pastors.form.additional_section")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="bio">{t("pastors.form.biography")}</Label>
            <RichTextEditor
              ref={bioEditorRef}
              className="border rounded-md"
              onReady={handleBioEditorReady}
              onChange={(_markdown, html) => set("bio", html)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">{t("pastors.form.notes")}</Label>
            <Textarea
              id="notes"
              value={form.notes ?? ""}
              onChange={(e) => set("notes", e.target.value)}
              rows={2}
              placeholder={t("pastors.form.notes_placeholder")}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          {t("pastors.form.cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create"
            ? t("pastors.form.create")
            : t("pastors.form.save")}
        </Button>
      </div>
    </form>
  );
}
