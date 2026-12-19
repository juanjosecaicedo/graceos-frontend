"use client";

import { Control, Controller } from "react-hook-form";
import { FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { KidPickupPersonResource } from "../../types";
import { KidCheckoutFormValues } from "../../validations/checkout";
import { PickupPersonTile } from "./pickup-person-tile";

interface Props {
  control: Control<KidCheckoutFormValues>;
  people: KidPickupPersonResource[];
}

/** The family's list, with the photos the parents uploaded from the app to compare faces. */
export function PickupPeoplePicker({ control, people }: Props) {
  const { t } = useTranslation();

  return (
    <Controller
      control={control}
      name="person_id"
      render={({ field, fieldState }) => (
        <FieldSet>
          <FieldLegend>{t("kids_checkin.checkout.who")}</FieldLegend>
          {people.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("kids_checkin.checkout.no_people")}</p>
          ) : (
            <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
              {people.map((person) => (
                <PickupPersonTile
                  key={person.id}
                  person={person}
                  selected={field.value === Number(person.id)}
                  onSelect={() => field.onChange(Number(person.id))}
                />
              ))}
            </div>
          )}
          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </FieldSet>
      )}
    />
  );
}
