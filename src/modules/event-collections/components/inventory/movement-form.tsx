"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { TextField } from "@/modules/sermons/components/form/text-field";
import { showServerErrors } from "@/modules/sermons/utils/errors";
import { useInventoryMutations } from "../../hooks/useInventoryMutations";
import { MANUAL_REASONS, type ItemResource } from "../../types/inventory";
import { withVariant } from "../../utils/format";
import { createMovementSchema, type MovementValues } from "../../validations";
import { SelectField } from "../form/select-field";

const EMPTY: MovementValues = { variant_id: "", reason: "restock", quantity: "" };

/** Unidades que entran o salen sin una venta. */
export function MovementForm({ collectionId, items }: { collectionId: string; items: ItemResource[] }) {
  const { t } = useTranslation();
  const { move } = useInventoryMutations(collectionId);
  const form = useForm<MovementValues>({ resolver: zodResolver(createMovementSchema(t)), defaultValues: EMPTY });
  const [reason, quantity] = useWatch({ control: form.control, name: ["reason", "quantity"] });
  const action = reason === "restock" ? "add" : "remove";
  const count = Number(quantity) || 0;

  const variants = items.flatMap(({ attributes: { name, variants } }) =>
    variants.map((variant) => ({ value: String(variant.id), label: `${withVariant(name, variant.name)} (${variant.stock})` })));

  const submit = form.handleSubmit(async (values) => {
    try {
      await move.mutateAsync({ variant_id: Number(values.variant_id), reason: values.reason, quantity: Number(values.quantity) });
      form.reset(EMPTY);
    } catch (error) {
      showServerErrors(error, form.setError);
    }
  });

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4 rounded-xl bg-card p-4.5 ring-1 ring-foreground/10">
      <h2 className="text-base font-semibold">{t("eventCollections.movements.heading")}</h2>
      <SelectField control={form.control} name="variant_id" label={t("eventCollections.inventory.item")} placeholder={t("eventCollections.movements.choose_item")} options={variants} />
      <div className="grid grid-cols-[minmax(0,1fr)_96px] items-start gap-2.5">
        <SelectField
          control={form.control}
          name="reason"
          label={t("eventCollections.movements.reason")}
          options={MANUAL_REASONS.map((value) => ({ value, label: t(`eventCollections.reasons.${value}`) }))}
        />
        <TextField control={form.control} name="quantity" label={t("eventCollections.movements.quantity")} inputMode="numeric" autoComplete="off" />
      </div>
      <Button type="submit" variant="outline" disabled={move.isPending} className="h-11 font-semibold">
        {move.isPending && <Spinner />}
        {count === 0 ? t("eventCollections.movements.save") : t(`eventCollections.movements.${action}_${count === 1 ? "one" : "many"}`, { count })}
      </Button>
    </form>
  );
}
