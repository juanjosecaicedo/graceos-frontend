"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "@/context/i18n-context";
import { usePastorsMutations } from "@/modules/pastors/hooks/usePastorsMutations";
import { PastorResource, PastorUpdateData } from "@/modules/pastors/types";
import {
  getPastorSchema,
  type PastorFormData,
} from "@/modules/pastors/validations";
import { PastorMemberSection } from "./form/pastor-member-section";
import { PastorRoleSection } from "./form/pastor-role-section";
import { PastorOrdinationSection } from "./form/pastor-ordination-section";
import { PastorAdditionalSection } from "./form/pastor-additional-section";
import { PastorFormActions } from "./form/pastor-form-actions";

interface Props {
  pastor?: PastorResource;
  mode: "create" | "edit";
}

export function PastorForm({ pastor, mode }: Props) {
  const router = useRouter();
  const { t } = useTranslation();
  const { create, update } = usePastorsMutations();

  const form = useForm<PastorFormData>({
    resolver: zodResolver(getPastorSchema(t)),
    defaultValues: {
      member_id: pastor?.attributes.member_id ?? 0,
      church_id: pastor?.attributes.church_id ?? 0,
      pastoral_role: pastor?.attributes.pastoral_role ?? "senior_pastor",
      status: pastor?.attributes.status ?? "active",
      ordination_date: pastor?.attributes.ordination_date ?? "",
      ordination_church: pastor?.attributes.ordination_church ?? "",
      credential_number: pastor?.attributes.credential_number ?? "",
      credential_expiry_date: pastor?.attributes.credential_expiry_date ?? "",
      bio: pastor?.attributes.bio ?? "",
      notes: pastor?.attributes.notes ?? "",
    },
  });

  const handleGenerateCredential = useCallback(() => {
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    form.setValue("credential_number", `CPD-${random}`, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [form]);

  const onSubmit = async (values: PastorFormData) => {
    try {
      if (mode === "create") {
        await create.mutateAsync(values);
        router.push("/pastors");
      } else if (pastor) {
        const { member_id: _memberId, ...updateFields } = values;
        void _memberId;
        const payload: PastorUpdateData = { id: pastor.id, ...updateFields };
        await update.mutateAsync(payload);
        router.push(`/pastors/${pastor.id}`);
      }
    } catch (err) {
      const details = (
        err as { details?: { errors?: Record<string, unknown> } }
      )?.details?.errors;
      if (details && typeof details === "object") {
        for (const [key, msgs] of Object.entries(details)) {
          const message = Array.isArray(msgs) ? msgs[0] : String(msgs);
          form.setError(key as keyof PastorFormData, {
            type: "server",
            message,
          });
        }
      }
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <PastorMemberSection control={form.control} isEdit={mode === "edit"} />
      <PastorRoleSection control={form.control} />
      <PastorOrdinationSection
        control={form.control}
        onGenerateCredential={handleGenerateCredential}
      />
      <PastorAdditionalSection control={form.control} />
      <PastorFormActions
        isSubmitting={create.isPending || update.isPending}
        mode={mode}
        onCancel={() => router.back()}
      />
    </form>
  );
}
