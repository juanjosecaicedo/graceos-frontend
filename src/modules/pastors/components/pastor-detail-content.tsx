"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  Calendar,
  IdCard,
  Landmark,
  Mail,
  Pencil,
  Phone,
  User,
  BookOpen,
  FileText,
  Clock,
  ExternalLink,
  DollarSign,
  ShieldAlert,
  Building2,
  CalendarOff,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { usePastor } from "@/modules/pastors/hooks/usePastorsQueries";
import { ContractsTab } from "@/modules/contracts/components/contracts-tab";
import { ChurchHistoriesTab } from "./church-histories/church-histories-tab";
import { AbsencesTab } from "@/modules/absences/components/absences-tab";
import {
  PASTORAL_ROLE_LABELS,
  PASTOR_STATUS_LABELS,
  PastorStatus,
  PastoralRole,
} from "@/modules/pastors/types";
import {
  type ContractType,
  type SalaryType,
  CONTRACT_TYPE_LABELS,
  SALARY_TYPE_LABELS,
} from "@/modules/contracts/types";
import { useTranslation } from "@/context/i18n-context";
import UserAvatar from "@/components/user-avatar";
import { PermissionGuard } from "@/components/auth/permission-guard";

interface Props {
  pastorId: string;
}

const STATUS_VARIANTS: Record<
  PastorStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  inactive: "secondary",
  retired: "outline",
  suspended: "destructive",
  on_leave: "secondary",
};

function InfoRow({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  href?: string;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <div className="size-8 rounded-lg bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-mono font-medium text-muted-foreground uppercase tracking-wider">
          {label}
        </p>
        {href ? (
          <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="text-xs font-semibold text-primary hover:underline break-words flex items-center gap-1"
          >
            <span>{value}</span>
            {href.startsWith("http") && (
              <ExternalLink className="size-3 shrink-0" />
            )}
          </a>
        ) : (
          <p className="text-xs font-semibold text-foreground break-words">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

function CredentialAlert({
  expiryDate,
  t,
}: {
  expiryDate: string | null;
  t: (key: string) => string;
}) {
  if (!expiryDate) return null;
  const date = new Date(expiryDate);
  const today = new Date();
  const in30 = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const isExpired = date < today;
  const isSoon = date <= in30 && !isExpired;
  if (!isExpired && !isSoon) return null;

  const message = isExpired
    ? t("pastors.detail.credential_expired").replace(
        "{date}",
        date.toLocaleDateString("es-CO"),
      )
    : t("pastors.detail.credential_expiring")
        .replace("{date}", date.toLocaleDateString("es-CO"))
        .replace(
          "{days}",
          String(Math.ceil((date.getTime() - today.getTime()) / 86400000)),
        );

  return (
    <div
      className={`flex items-center gap-2.5 rounded-xl p-3.5 border text-xs font-medium ${isExpired ? "bg-destructive/10 text-destructive border-destructive/30" : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"}`}
    >
      {isExpired ? (
        <ShieldAlert className="size-4 shrink-0" />
      ) : (
        <AlertTriangle className="size-4 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}

export function PastorDetailContent({ pastorId }: Props) {
  const router = useRouter();
  const { t } = useTranslation();
  const { data, isLoading } = usePastor(pastorId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <Card className="border border-border/80 shadow-2xs">
            <CardContent className="pt-6 space-y-3 flex flex-col items-center">
              <Skeleton className="size-16 rounded-full mx-auto" />
              <Skeleton className="h-5 w-3/4 mx-auto" />
              <Skeleton className="h-4 w-1/2 mx-auto" />
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-8">
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center border-dashed">
        <p className="text-sm text-muted-foreground">
          {t("pastors.detail.not_found")}
        </p>
      </Card>
    );
  }

  const attrs = data.attributes;
  const member = attrs.member?.data;
  const fullName =
    member?.full_name ??
    `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim();
  const avatarUrl = (member as any)?.avatar;
  const color = member?.color ?? "#94a3b8";
  const status = attrs.status as PastorStatus;
  const role = attrs.pastoral_role as PastoralRole;
  const contract = attrs.active_contract;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sidebar (Left Column) */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <Card className="border border-border/80 shadow-2xs">
          <CardContent className="pt-6 flex flex-col items-center text-center gap-4">
            <UserAvatar
              name={fullName}
              avatar={avatarUrl}
              color={color}
              className="size-16 font-bold text-base shadow-md"
            />

            <div className="space-y-1">
              <p className="font-bold text-lg leading-tight text-foreground">
                {fullName || "—"}
              </p>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                <Badge
                  variant={STATUS_VARIANTS[status] ?? "outline"}
                  className="font-mono text-xs"
                >
                  {PASTOR_STATUS_LABELS[status] ?? status}
                </Badge>
                <Badge
                  variant="outline"
                  className="font-mono text-xs bg-primary/5 text-primary border-primary/20"
                >
                  {PASTORAL_ROLE_LABELS[role] ?? role}
                </Badge>
              </div>
            </div>

            <Separator />

            <div className="w-full flex flex-col gap-3 text-left">
              {member?.email && (
                <InfoRow
                  icon={<Mail className="size-4" />}
                  label={t("pastors.detail.email")}
                  value={member.email}
                  href={`mailto:${member.email}`}
                />
              )}
              {member?.phone && (
                <InfoRow
                  icon={<Phone className="size-4" />}
                  label={t("pastors.detail.phone")}
                  value={member.phone}
                  href={`tel:${member.phone}`}
                />
              )}
              {attrs.church && (
                <InfoRow
                  icon={<Building2 className="size-4" />}
                  label={t("pastors.detail.church")}
                  value={attrs.church.data.name}
                />
              )}
              {attrs.ordination_date && (
                <InfoRow
                  icon={<Calendar className="size-4" />}
                  label={t("pastors.detail.ordination")}
                  value={new Date(attrs.ordination_date).toLocaleDateString(
                    "es-CO",
                    { year: "numeric", month: "long", day: "numeric" },
                  )}
                />
              )}
            </div>

            <PermissionGuard permissions={["edit_pastors"]}>
              <Separator />
              <Button
                className="w-full"
                variant="outline"
                size="sm"
                onClick={() => router.push(`/pastors/${pastorId}/edit`)}
              >
                <Pencil data-icon="inline-start" />
                {t("pastors.detail.edit_pastor")}
              </Button>
            </PermissionGuard>
          </CardContent>
        </Card>

        {attrs.credential_expiry_date && (
          <CredentialAlert expiryDate={attrs.credential_expiry_date} t={t} />
        )}

        {contract && (
          <Card className="border border-border/80 shadow-2xs">
            <CardHeader className="pb-2 border-b border-border/60">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2 text-muted-foreground">
                <FileText className="size-4 text-primary" />
                {t("pastors.detail.active_contract")}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-3 flex flex-col gap-2.5 text-xs">
              <div>
                <span className="text-[10px] font-mono text-muted-foreground uppercase block">
                  {t("pastors.detail.type")}
                </span>
                <span className="font-semibold text-foreground">
                  {t(
                    CONTRACT_TYPE_LABELS[
                      contract.data.attributes.contract_type as ContractType
                    ] ?? contract.data.attributes.contract_type,
                  )}
                </span>
              </div>
              {contract.data.attributes.salary && (
                <div>
                  <span className="text-[10px] font-mono text-muted-foreground uppercase block">
                    {t("pastors.detail.salary")}
                  </span>
                  <div className="flex items-center gap-1 font-semibold text-foreground">
                    <DollarSign className="size-3.5 text-emerald-500" />
                    <span>
                      $
                      {Number(contract.data.attributes.salary).toLocaleString(
                        "es-CO",
                      )}{" "}
                      {contract.data.attributes.salary_currency || "COP"}
                    </span>
                    {contract.data.attributes.salary_type && (
                      <span className="text-[10px] text-muted-foreground font-mono">
                        /{" "}
                        {t(
                          SALARY_TYPE_LABELS[
                            contract.data.attributes.salary_type as SalaryType
                          ] ?? contract.data.attributes.salary_type,
                        )}
                      </span>
                    )}
                  </div>
                </div>
              )}
              <div>
                <span className="text-[10px] font-mono text-muted-foreground uppercase block">
                  {t("pastors.detail.end")}
                </span>
                <span className="font-medium text-foreground">
                  {contract.data.attributes.end_date
                    ? new Date(
                        contract.data.attributes.end_date,
                      ).toLocaleDateString("es-CO", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : t("pastors.detail.indefinite")}
                </span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main content with tabs (Right Column) */}
      <div className="lg:col-span-8 flex flex-col gap-4">
        <Tabs defaultValue="profile">
          <TabsList className="mb-2">
            <TabsTrigger value="profile" className="gap-1.5 text-xs">
              <User className="size-3.5" />
              {t("pastors.detail.tab_profile")}
            </TabsTrigger>
            <TabsTrigger value="contracts" className="gap-1.5 text-xs">
              <FileText className="size-3.5" />
              {t("pastors.detail.tab_contracts")}
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-1.5 text-xs">
              <Clock className="size-3.5" />
              {t("pastors.detail.tab_history")}
            </TabsTrigger>
            <TabsTrigger value="absences" className="gap-1.5 text-xs">
              <CalendarOff className="size-3.5" />
              {t("pastors.detail.tab_absences")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="flex flex-col gap-4 pt-2">
            <Card className="border border-border/80 shadow-2xs">
              <CardHeader className="pb-3 border-b border-border/60">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <IdCard className="size-4 text-primary" />
                  {t("pastors.detail.credentials")}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoRow
                  icon={<IdCard className="size-4" />}
                  label={t("pastors.detail.credential_number")}
                  value={attrs.credential_number}
                />
                <InfoRow
                  icon={<Calendar className="size-4" />}
                  label={t("pastors.detail.credential_expiry")}
                  value={
                    attrs.credential_expiry_date
                      ? new Date(
                          attrs.credential_expiry_date,
                        ).toLocaleDateString("es-CO", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : null
                  }
                />
                <InfoRow
                  icon={<Calendar className="size-4" />}
                  label={t("pastors.detail.ordination_date")}
                  value={
                    attrs.ordination_date
                      ? new Date(attrs.ordination_date).toLocaleDateString(
                          "es-CO",
                          { year: "numeric", month: "long", day: "numeric" },
                        )
                      : null
                  }
                />
                <InfoRow
                  icon={<Landmark className="size-4" />}
                  label={t("pastors.detail.ordination_church")}
                  value={attrs.ordination_church}
                />
              </CardContent>
            </Card>

            {attrs.bio && (
              <Card className="border border-border/80 shadow-2xs">
                <CardHeader className="pb-3 border-b border-border/60">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <BookOpen className="size-4 text-primary" />
                    {t("pastors.detail.biography")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <div
                    className="text-xs leading-relaxed text-muted-foreground [&_h1]:text-lg [&_h1]:font-bold [&_h1]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:mb-2 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mb-1 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_li]:mb-1 [&_strong]:font-semibold [&_em]:italic [&_a]:underline"
                    dangerouslySetInnerHTML={{ __html: attrs.bio }}
                  />
                </CardContent>
              </Card>
            )}

            {attrs.notes && (
              <Card className="border border-border/80 shadow-2xs">
                <CardHeader className="pb-3 border-b border-border/60">
                  <CardTitle className="text-sm font-bold">
                    {t("pastors.detail.internal_notes")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {attrs.notes}
                  </p>
                </CardContent>
              </Card>
            )}

            <Card className="border border-border/80 shadow-2xs">
              <CardHeader className="pb-3 border-b border-border/60">
                <CardTitle className="text-sm font-bold">
                  {t("pastors.detail.record")}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoRow
                  icon={<Calendar className="size-4" />}
                  label={t("pastors.detail.created")}
                  value={attrs.created_at}
                />
                <InfoRow
                  icon={<Calendar className="size-4" />}
                  label={t("pastors.detail.updated")}
                  value={attrs.updated_at}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contracts">
            <ContractsTab parentType="pastors" parentId={pastorId} churchId={attrs.church_id} />
          </TabsContent>

          <TabsContent value="history">
            <ChurchHistoriesTab pastorId={pastorId} />
          </TabsContent>

          <TabsContent value="absences" className="pt-2">
            <AbsencesTab
              absentableType="pastor"
              absentableId={pastorId}
              churchId={attrs.church_id}
              personName={member?.full_name || `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
