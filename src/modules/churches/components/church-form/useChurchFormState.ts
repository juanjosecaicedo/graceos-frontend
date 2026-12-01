import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getChurchSchema, type ChurchFormData } from "@/modules/churches/validations";
import type { ChurchAttributes } from "@/modules/churches/types";
import { useChurchesMutations } from "@/modules/churches/hooks/useChurchesMutations";
import { useDistricts } from "@/modules/districts/hooks/useDistrictsQueries";
import { useTranslation } from "@/context/i18n-context";
import { DEFAULT_COLOR } from "@/lib/utils";

interface UseChurchFormStateProps {
  mode: "create" | "edit";
  initial_data?: ChurchAttributes;
  id?: string | number;
}

export function useChurchFormState({ mode, initial_data, id }: UseChurchFormStateProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const { create, update } = useChurchesMutations();
  const { data: districtsData } = useDistricts({ per_page: 100 });

  const form = useForm<ChurchFormData>({
    resolver: zodResolver(getChurchSchema(t)),
    defaultValues: {
      name: initial_data?.name ?? "",
      type: initial_data?.type ?? "church",
      address: initial_data?.address ?? "",
      city: initial_data?.city ?? "",
      state: initial_data?.state ?? "",
      email: initial_data?.email ?? "",
      foundation_date: initial_data?.foundation_date ?? "",
      latitude: initial_data?.latitude ?? null,
      longitude: initial_data?.longitude ?? null,
      status: initial_data?.status ?? "active",
      color: initial_data?.color ?? DEFAULT_COLOR,
      district_id: initial_data?.district_id ?? null,
      parent_id: initial_data?.parent_id ?? null,
      responsible_id: initial_data?.responsible_id ?? null,
      assistant_id: initial_data?.assistant_id ?? null,
      logo_id: initial_data?.logo_id ?? null,
      country: initial_data?.country ?? "co",
    },
  });

  const onSubmit = async (data: ChurchFormData) => {
    if (mode === "create") {
      await create.mutateAsync(data);
    } else {
      await update.mutateAsync({ id: id!, ...data });
    }
    router.push("/churches");
    router.refresh();
  };

  const isSubmitting = form.formState.isSubmitting || create.isPending || update.isPending;

  return { form, onSubmit: form.handleSubmit(onSubmit), isSubmitting, districtsData, t };
}
