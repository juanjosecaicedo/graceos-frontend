"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Pencil } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CampaignFormData,
  getCampaignSchema,
} from "@/modules/donations/validations";
import { CampaignResource } from "@/modules/donations/types/campaigns";
import {
  useCampaigns,
  useDonationCategories,
} from "@/modules/donations/hooks/useCampaignsQueries";
import { useCampaignsMutations } from "@/modules/donations/hooks/useCampaignsMutations";
import { CampaignFormDialog } from "./campaign-form-dialog";
import { PermissionGuard } from "@/components/auth/permission-guard";
import DonationsContent from "./donations-content";
import { cn, formatPrice } from "@/lib/utils";
import Link from "next/link";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

function percentageColor(progress: string): string {
  const value = parseInt(progress, 10);
  if (value < 20) return "bg-red-500";
  if (value < 40) return "bg-yellow-500";
  if (value < 60) return "bg-green-500";
  if (value < 80) return "bg-blue-500";
  return "bg-lime-500";
}

export default function CampaignsContent() {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] =
    useState<CampaignResource | null>(null);

  const { data: campaignsData, isLoading: loadingCampaigns } = useCampaigns({
    perPage: 100,
  });
  const { data: categoriesData } = useDonationCategories({ perPage: 100 });

  const campaigns = useMemo(() => campaignsData?.data ?? [], [campaignsData]);
  const categories = useMemo(
    () => categoriesData?.data ?? [],
    [categoriesData],
  );

  const {
    create,
    update,
    isLoading: isLoadingMutations,
  } = useCampaignsMutations();

  const schema = useMemo(() => getCampaignSchema(t), [t]);

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      goal: 0,
      startDate: new Date(),
      endDate: new Date(),
      categoryId: undefined as unknown as number,
      churchId: null,
    },
  });

  const onSubmit = async (formData: CampaignFormData) => {
    if (!selectedCampaign) {
      create.mutate(formData);
    } else {
      update.mutate({ id: selectedCampaign.id, ...formData });
    }
    form.reset();
    setIsDialogOpen(false);
    setSelectedCampaign(null);
  };

  const handleEdit = (campaign: CampaignResource) => {
    setSelectedCampaign(campaign);
    form.reset({
      name: campaign.attributes.name,
      description: campaign.attributes.description,
      goal: Number(campaign.attributes.goal),
      startDate: new Date(campaign.attributes.start_date),
      endDate: new Date(campaign.attributes.end_date),
      categoryId: campaign.attributes.category_id,
      churchId: campaign.attributes.church_id,
    });
    setIsDialogOpen(true);
  };

  const handleReset = () => {
    setSelectedCampaign(null);
    form.reset({
      name: "",
      description: "",
      goal: 0,
      startDate: new Date(),
      endDate: new Date(),
      categoryId: undefined as unknown as number,
      churchId: null,
    });
  };

  const isLoadingGrid = loadingCampaigns || isLoadingMutations;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div />
        <div className="flex items-center gap-2">
          <Button variant="link" asChild>
            <Link href="/finances/donation-categories">
              {t("donations.campaigns.actions.donation_categories")}
            </Link>
          </Button>
          <PermissionGuard permissions={[PERMISSIONS.DONATIONS.CREATE]}>
            <CampaignFormDialog
              isOpen={isDialogOpen}
              onOpenChange={setIsDialogOpen}
              form={form}
              onSubmit={onSubmit}
              selectedCampaign={selectedCampaign}
              onReset={handleReset}
              categories={categories}
            />
          </PermissionGuard>
        </div>
      </div>

      <section
        aria-label={t("donations.campaigns.section_label")}
        aria-busy={isLoadingGrid}
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {isLoadingGrid
          ? [1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <div
                    aria-hidden="true"
                    className="h-5 bg-muted animate-pulse rounded w-3/4"
                  />
                </CardHeader>
                <CardContent>
                  <div
                    aria-hidden="true"
                    className="h-16 bg-muted animate-pulse rounded"
                  />
                </CardContent>
              </Card>
            ))
          : campaigns.map((campaign) => {
              const rawProgress = parseFloat(campaign.attributes.progress);
              const clampedProgress = Number.isNaN(rawProgress)
                ? 0
                : Math.min(Math.max(rawProgress, 0), 100);
              const donorCount = campaign.attributes.donors ?? 0;

              return (
                <Card
                  key={campaign.id}
                  className="hover:shadow-lg transition-shadow duration-200"
                >
                  <CardHeader className="flex justify-between items-start flex-row">
                    <div className="w-full">
                      <CardTitle className="text-lg">
                        {campaign.attributes.name}
                      </CardTitle>
                      <CardDescription>
                        {t("donations.campaigns.card.goal", {
                          amount: formatPrice(campaign.attributes.goal),
                        })}
                      </CardDescription>
                    </div>
                    <PermissionGuard permissions={[PERMISSIONS.DONATIONS.EDIT]}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0"
                        aria-label={t(
                          "donations.campaigns.actions.edit_campaign_aria",
                          { name: campaign.attributes.name },
                        )}
                        onClick={() => handleEdit(campaign)}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </PermissionGuard>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {campaign.attributes.progress && (
                        <>
                          <div className="flex justify-between text-sm">
                            <span>
                              {t("donations.campaigns.card.progress")}
                            </span>
                            <span>{campaign.attributes.progress}%</span>
                          </div>
                          <div
                            role="progressbar"
                            aria-valuenow={Math.round(clampedProgress)}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={t(
                              "donations.campaigns.card.progress_aria",
                              {
                                name: campaign.attributes.name,
                                progress: campaign.attributes.progress,
                              },
                            )}
                            className="w-full bg-muted rounded-full h-2"
                          >
                            <div
                              className={cn(
                                "rounded-full h-2",
                                percentageColor(campaign.attributes.progress),
                              )}
                              style={{
                                width: `${clampedProgress}%`,
                              }}
                            />
                          </div>
                        </>
                      )}
                      <div className="flex justify-between items-center mt-4">
                        <div>
                          <p
                            className={cn(
                              "text-2xl font-bold",
                              campaign.attributes.collected
                                ? "text-green-700 dark:text-green-400"
                                : "text-red-700 dark:text-red-400",
                            )}
                          >
                            {formatPrice(campaign.attributes.collected || "0")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t("donations.campaigns.card.collected")}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            {donorCount === 1
                              ? t("donations.campaigns.card.donor_singular", {
                                  count: donorCount,
                                })
                              : t("donations.campaigns.card.donor_plural", {
                                  count: donorCount,
                                })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t("donations.campaigns.card.participants")}
                          </p>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-2">
                        {campaign.attributes.start_date} —{" "}
                        {campaign.attributes.end_date}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
      </section>

      {!loadingCampaigns && campaigns.length === 0 && (
        <div
          role="status"
          className="flex flex-col items-center justify-center h-52"
        >
          <p className="text-sm">{t("donations.campaigns.empty.title")}</p>
          <p className="text-muted-foreground text-sm">
            {t("donations.campaigns.empty.description")}
          </p>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("donations.donors_section.title")}</CardTitle>
          <CardDescription>
            {t("donations.donors_section.description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DonationsContent campaigns={campaigns} />
        </CardContent>
      </Card>
    </div>
  );
}
