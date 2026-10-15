"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useVisitorFollowUpsMutations } from "@/modules/members/hooks/useVisitorFollowUpsMutations";
import { useTranslation } from "@/context/i18n-context";
import {
  FollowUpMethod,
  FollowUpOutcome,
  VisitorFollowUpCreateData,
} from "@/modules/members/types/members";

interface Props {
  memberId: string | number;
}

const defaultForm: VisitorFollowUpCreateData = {
  followed_by: 0,
  followup_date: new Date().toISOString().split("T")[0],
  method: "phone_call",
  outcome: "interested",
  notes: "",
  next_followup_date: "",
};

export function VisitorFollowUpCreateForm({ memberId }: Props) {
  const { t } = useTranslation();
  const { create } = useVisitorFollowUpsMutations(memberId);
  const [form, setForm] = useState<VisitorFollowUpCreateData>(defaultForm);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: VisitorFollowUpCreateData = {
      ...form,
      notes: form.notes || undefined,
      next_followup_date: form.next_followup_date || undefined,
    };
    await create.mutateAsync(payload);
    setForm(defaultForm);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("members.visitors.follow_ups.form.title")}</CardTitle>
        <CardDescription>
          {t("members.visitors.follow_ups.form.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="followup_date">
                {t("members.visitors.follow_ups.form.followup_date")}
              </Label>
              <Input
                id="followup_date"
                type="date"
                value={form.followup_date}
                onChange={(e) =>
                  setForm({ ...form, followup_date: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="next_followup_date">
                {t("members.visitors.follow_ups.form.next_followup_date")}
              </Label>
              <Input
                id="next_followup_date"
                type="date"
                value={form.next_followup_date}
                onChange={(e) =>
                  setForm({ ...form, next_followup_date: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t("members.visitors.follow_ups.form.method")}</Label>
              <Select
                value={form.method}
                onValueChange={(v) =>
                  setForm({ ...form, method: v as FollowUpMethod })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone_call">
                    {t("members.visitors.follow_ups.method.phone_call")}
                  </SelectItem>
                  <SelectItem value="whatsapp">
                    {t("members.visitors.follow_ups.method.whatsapp")}
                  </SelectItem>
                  <SelectItem value="visit">
                    {t("members.visitors.follow_ups.method.visit")}
                  </SelectItem>
                  <SelectItem value="email">
                    {t("members.visitors.follow_ups.method.email")}
                  </SelectItem>
                  <SelectItem value="in_person">
                    {t("members.visitors.follow_ups.method.in_person")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("members.visitors.follow_ups.form.outcome")}</Label>
              <Select
                value={form.outcome}
                onValueChange={(v) =>
                  setForm({ ...form, outcome: v as FollowUpOutcome })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="no_answer">
                    {t("members.visitors.follow_ups.outcome.no_answer")}
                  </SelectItem>
                  <SelectItem value="interested">
                    {t("members.visitors.follow_ups.outcome.interested")}
                  </SelectItem>
                  <SelectItem value="not_interested">
                    {t("members.visitors.follow_ups.outcome.not_interested")}
                  </SelectItem>
                  <SelectItem value="will_return">
                    {t("members.visitors.follow_ups.outcome.will_return")}
                  </SelectItem>
                  <SelectItem value="converted">
                    {t("members.visitors.follow_ups.outcome.converted")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">
              {t("members.visitors.follow_ups.form.notes")}
            </Label>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              placeholder={t(
                "members.visitors.follow_ups.form.notes_placeholder",
              )}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={create.isPending}>
              {create.isPending
                ? t("members.visitors.follow_ups.form.saving")
                : t("members.visitors.follow_ups.form.save")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
