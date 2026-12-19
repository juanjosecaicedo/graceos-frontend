"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { KidRoomAttributes } from "../../types";
import { KidRoomFormValues, createKidRoomSchema } from "../../validations/room";
import { RoomAgeField } from "./room-age-field";
import { RoomNumberField } from "./room-number-field";
import { RoomTextFields } from "./room-text-fields";

interface Props {
  room?: KidRoomAttributes;
  isPending: boolean;
  onSubmit: (values: KidRoomFormValues) => Promise<void>;
}

const EMPTY: KidRoomFormValues = {
  name: "", min_age_months: 0, max_age_months: 35, capacity: null, kids_per_teacher: null, location: null, is_active: true,
};

/** Reusable form for creating and editing a room. */
export function KidRoomForm({ room, isPending, onSubmit }: Props) {
  const { t } = useTranslation();
  const form = useForm<KidRoomFormValues>({
    resolver: zodResolver(createKidRoomSchema(t)),
    defaultValues: room ? {
      name: room.name, min_age_months: room.min_age_months, max_age_months: room.max_age_months,
      capacity: room.capacity, kids_per_teacher: room.kids_per_teacher, location: room.location, is_active: room.is_active,
    } : EMPTY,
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="mx-auto max-w-2xl space-y-6">
      <Card>
        <CardContent className="p-6">
          <FieldGroup>
            <RoomTextFields control={form.control} />
            <div className="grid gap-4 sm:grid-cols-2">
              <RoomAgeField control={form.control} name="min_age_months" label={t("kids_checkin.rooms.form.min_age")} />
              <RoomAgeField control={form.control} name="max_age_months" label={t("kids_checkin.rooms.form.max_age")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <RoomNumberField control={form.control} name="capacity" label={t("kids_checkin.rooms.form.capacity")} />
              <RoomNumberField control={form.control} name="kids_per_teacher" label={t("kids_checkin.rooms.form.kids_per_teacher")} />
            </div>
          </FieldGroup>
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>{t(room ? "kids_checkin.rooms.form.save" : "kids_checkin.rooms.form.create")}</Button>
      </div>
    </form>
  );
}
