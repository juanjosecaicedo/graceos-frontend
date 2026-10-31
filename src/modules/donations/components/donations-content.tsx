"use client";

import { useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import { DataTable } from "@/components/data-table";
import {
  PermissionGuard,
  usePermissions,
} from "@/components/auth/permission-guard";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  DonationFormData,
  getDonationSchema,
} from "@/modules/donations/validations";
import { handleGenericFilterChange } from "@/lib/utils";
import { DonationResource, Filters } from "@/modules/donations/types/donations";
import { CampaignResource } from "@/modules/donations/types/campaigns";
import { useDonations } from "@/modules/donations/hooks/useDonationsQueries";
import { useDonationsMutations } from "@/modules/donations/hooks/useDonationsMutations";
import { DonationStatsCards } from "./donation-stats-cards";
import { getDonationColumns } from "./donation-columns";
import { DonationFormDialog } from "./donation-form-dialog";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

interface DonationsContentProps {
  campaigns: CampaignResource[];
  churchId?: number;
}

export default function DonationsContent({
  campaigns,
  churchId,
}: DonationsContentProps) {
  const { t, locale } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] =
    useState<DonationResource | null>(null);
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission(PERMISSIONS.DONATIONS.EDIT);
  const canDelete = permissions.hasPermission(PERMISSIONS.DONATIONS.DELETE);

  const [filtersData, setFiltersData] = useState<Filters>({
    search: "",
    page: 1,
    perPage: 10,
  });

  const {
    data,
    isLoading: loadingDonations,
    refetch,
  } = useDonations(filtersData);

  const donations = useMemo(() => data?.data ?? [], [data]);
  const columns = useMemo(() => getDonationColumns(t, locale), [t, locale]);

  const pagination = useMemo(
    () => ({
      page: data?.meta?.current_page ?? 1,
      pageSize: data?.meta?.per_page ?? 10,
      total: data?.meta?.total ?? 0,
    }),
    [data],
  );

  const {
    create,
    update,
    destroy,
    isLoading: isLoadingMutations,
  } = useDonationsMutations();

  const schema = useMemo(() => getDonationSchema(t), [t]);

  const form = useForm<DonationFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: 0,
      date: new Date(),
      donor: "",
      note: "",
      type: "anonymous",
      campaignId: undefined as unknown as number,
      memberId: null,
    },
  });

  const selectedCampaignId = useWatch({
    control: form.control,
    name: "campaignId",
  });
  const campaignChurchId = useMemo(
    () =>
      campaigns.find((c) => Number(c.id) === selectedCampaignId)?.attributes
        .church_id,
    [campaigns, selectedCampaignId],
  );

  const onSubmit = async (formData: DonationFormData) => {
    if (!selectedDonation) {
      create.mutate(formData);
    } else {
      update.mutate({ id: selectedDonation.id, ...formData });
    }
    form.reset();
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

  const handleDelete = (id: string | number) => {
    destroy.mutate(id);
  };

  const handleReset = () => {
    setSelectedDonation(null);
    form.reset({
      amount: 0,
      date: new Date(),
      donor: "",
      note: "",
      type: "anonymous",
      campaignId: undefined as unknown as number,
      memberId: null,
    });
  };

  const isLoading = loadingDonations || isLoadingMutations;

  return (
    <>
      <DonationStatsCards
        totalDonations={data?.meta?.total_donations}
        monthlyIncome={data?.meta?.monthly_income}
        recordsTotal={data?.meta?.total}
        isLoading={loadingDonations}
      />
      <DataTable
        columns={columns}
        data={donations}
        searchKey="attributes.donor"
        searchPlaceholder={t("donations.table.search_placeholder")}
        filters={[]}
        loading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={refetch}
        pagination={{
          ...pagination,
          onPageChange: (page) => {
            handleGenericFilterChange("page", page, setFiltersData);
          },
          onPageSizeChange: (pageSize) => {
            handleGenericFilterChange("perPage", pageSize, setFiltersData);
          },
        }}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.DONATIONS.CREATE]}>
            <DonationFormDialog
              isOpen={isDialogOpen}
              onOpenChange={setIsDialogOpen}
              form={form}
              onSubmit={onSubmit}
              selectedDonation={selectedDonation}
              onReset={handleReset}
              campaigns={campaigns}
              churchId={campaignChurchId ?? churchId}
            />
          </PermissionGuard>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage={t("donations.table.empty_message")}
        showConfirmOnDelete={true}
      />
    </>
  );
}
