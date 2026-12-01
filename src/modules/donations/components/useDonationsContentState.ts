"use client";

import { useMemo, useState } from "react";
import { useWatch, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { DonationFormData, getDonationSchema } from "@/modules/donations/validations";
import { DonationResource, Filters } from "@/modules/donations/types/donations";
import { CampaignResource } from "@/modules/donations/types/campaigns";
import { useDonations } from "@/modules/donations/hooks/useDonationsQueries";
import { useDonationsMutations } from "@/modules/donations/hooks/useDonationsMutations";

const DEFAULT_VALUES: DonationFormData = {
  amount: 0,
  date: new Date(),
  donor: "",
  note: "",
  type: "anonymous",
  campaignId: undefined as unknown as number,
  memberId: null,
};

interface Props {
  campaigns: CampaignResource[];
  churchId?: number;
}

const DONATIONS_TABLE_SCHEMA = {} as const;

export function useDonationsContentState({ campaigns, churchId }: Props) {
  const { t, locale } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<DonationResource | null>(null);
  const permissions = usePermissions();
  const urlState = useTableUrlState({ schema: DONATIONS_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 });
  const filtersData: Filters = useMemo(
    () => ({ search: urlState.search, page: urlState.page, perPage: urlState.perPage }),
    [urlState.search, urlState.page, urlState.perPage]
  );

  const { data, isLoading: loadingDonations, refetch } = useDonations(filtersData);
  const { create, update, destroy, isLoading: isLoadingMutations } = useDonationsMutations();

  const schema = useMemo(() => getDonationSchema(t), [t]);
  const form = useForm<DonationFormData>({ resolver: zodResolver(schema), defaultValues: DEFAULT_VALUES });

  const selectedCampaignId = useWatch({ control: form.control, name: "campaignId" });
  const campaignChurchId = useMemo(
    () => campaigns.find((c) => Number(c.id) === selectedCampaignId)?.attributes.church_id ?? churchId,
    [campaigns, selectedCampaignId, churchId]
  );

  const onSubmit = async (formData: DonationFormData) => {
    if (!selectedDonation) create.mutate(formData);
    else update.mutate({ id: selectedDonation.id, ...formData });
    form.reset(DEFAULT_VALUES);
    setIsDialogOpen(false);
    setSelectedDonation(null);
  };

  const handleEdit = (donation: DonationResource) => {
    setSelectedDonation(donation);
    form.reset({
      amount: Number(donation.attributes.amount),
      date: new Date(donation.attributes.date),
      donor: donation.attributes.donor,
      note: donation.attributes.note,
      type: donation.attributes.type,
      campaignId: donation.attributes.campaign_id,
      memberId: donation.attributes.member_id,
    });
    setIsDialogOpen(true);
  };

  const handleReset = () => { setSelectedDonation(null); form.reset(DEFAULT_VALUES); };

  return {
    t, locale, isDialogOpen, setIsDialogOpen, selectedDonation,
    canEdit: permissions.hasPermission(PERMISSIONS.DONATIONS.EDIT),
    canDelete: permissions.hasPermission(PERMISSIONS.DONATIONS.DELETE),
    urlState, data, refetch,
    isLoading: loadingDonations || isLoadingMutations,
    form, campaignChurchId, onSubmit, handleEdit,
    handleDelete: (id: string | number) => destroy.mutate(id),
    handleReset,
  };
}
