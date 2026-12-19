"use client";

import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { useKidRooms } from "../../hooks/useKidRooms";
import { useKidsCheckinMutations } from "../../hooks/useKidsCheckinMutations";
import { KidCheckinBatchResource, StationFamily } from "../../types";
import { StationCheckinFormValues, createStationCheckinSchema } from "../../validations/station";
import { StationChildRow } from "./station-child-row";

interface Props {
  family: StationFamily;
  churchId?: number;
  serviceId: number | null;
  onBack: () => void;
  onCheckedIn: (batch: KidCheckinBatchResource) => void;
}

export function StationFamilyCheckin({ family, churchId, serviceId, onBack, onCheckedIn }: Props) {
  const { t } = useTranslation();
  const { checkIn } = useKidsCheckinMutations();
  const { data: rooms } = useKidRooms({ church_id: churchId, active_only: true });
  const preChecked = new Set(family.today?.checkins.map((c) => c.member_id));
  const form = useForm<StationCheckinFormValues>({
    resolver: zodResolver(createStationCheckinSchema(t)),
    defaultValues: {
      children: family.children.map((child) => ({
        member_id: child.id,
        selected: preChecked.size === 0 || preChecked.has(child.id),
        kid_room_id: child.suggested_room?.id ?? null,
        note: "",
      })),
    },
  });
  const { fields } = useFieldArray({ control: form.control, name: "children" });

  const submit = form.handleSubmit(async ({ children }) => {
    const res = await checkIn.mutateAsync({
      family_id: family.family.id,
      service_id: serviceId,
      children: children.filter((c) => c.selected).map(({ member_id, kid_room_id, note }) => ({ member_id, kid_room_id, note: note || null })),
    });
    onCheckedIn(res.data);
  });

  return (
    <Card>
      <CardHeader>
        <Button type="button" variant="ghost" size="sm" className="w-fit" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />{t("kids_checkin.station.back")}
        </Button>
        <CardTitle>{family.family.name}</CardTitle>
        <CardDescription>
          {family.today ? t("kids_checkin.station.prechecked_hint") : family.guardians.map((g) => g.full_name).join(", ")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {family.children.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("kids_checkin.station.no_children")}</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <ul className="space-y-3">
              {fields.map((field, index) => (
                <StationChildRow
                  key={field.id}
                  index={index}
                  control={form.control}
                  child={family.children[index]}
                  rooms={rooms?.data ?? []}
                />
              ))}
            </ul>
            {form.formState.errors.children?.root && <FieldError errors={[form.formState.errors.children.root]} />}
            {form.formState.errors.children?.message && <FieldError>{form.formState.errors.children.message}</FieldError>}
            <Button type="submit" size="lg" className="w-full" disabled={checkIn.isPending}>
              {t("kids_checkin.station.confirm")}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
