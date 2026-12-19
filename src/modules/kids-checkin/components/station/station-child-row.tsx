"use client";

import { Control, Controller } from "react-hook-form";
import { TriangleAlert } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { KidRoomResource, StationChild, splitAge } from "../../types";
import { StationCheckinFormValues } from "../../validations/station";

interface Props {
  index: number;
  control: Control<StationCheckinFormValues>;
  child: StationChild;
  rooms: KidRoomResource[];
}

/** A child to check in, with the suggested room (which the volunteer can change) and a note. */
export function StationChildRow({ index, control, child, rooms }: Props) {
  const { t } = useTranslation();
  const age = splitAge(child.age_months);

  return (
    <li className="space-y-3 rounded-lg border p-3">
      <Controller
        control={control}
        name={`children.${index}.selected`}
        render={({ field }) => (
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
            <span className="flex-1">
              <span className="block font-medium">{child.full_name}</span>
              <span className="text-xs text-muted-foreground">{t("kids_checkin.age", age)}</span>
            </span>
          </label>
        )}
      />
      {child.allergies && (
        <p className="flex items-center gap-2 text-sm text-destructive">
          <TriangleAlert className="h-4 w-4" aria-hidden="true" />
          {t("kids_checkin.allergy", { allergies: child.allergies })}
        </p>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <Controller
          control={control}
          name={`children.${index}.kid_room_id`}
          render={({ field }) => (
            <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(Number(v))}>
              <SelectTrigger aria-label={t("kids_checkin.station.room")}>
                <SelectValue placeholder={t("kids_checkin.station.room_placeholder")} />
              </SelectTrigger>
              <SelectContent>
                {rooms.map((room) => (
                  <SelectItem key={room.id} value={String(room.id)}>{room.attributes.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <Controller
          control={control}
          name={`children.${index}.note`}
          render={({ field }) => (
            <Input {...field} placeholder={t("kids_checkin.station.note_placeholder")} aria-label={t("kids_checkin.station.note_placeholder")} />
          )}
        />
      </div>
    </li>
  );
}
