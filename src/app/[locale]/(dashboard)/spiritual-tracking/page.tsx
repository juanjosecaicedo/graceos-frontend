"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import UserAvatar from "@/components/user-avatar";
import {
  Heart,
  TrendingUp,
  Users,
  Search,
  Droplets,
  Star,
  Calendar,
  ChurchIcon,
  UserCheck,
  Trophy,
  Flame,
  Sparkles,
} from "lucide-react";
import ChruchComboboxField from "@/components/church-field";
import { useSpiritualTracking } from "@/modules/spiritual-tracking/hooks/useSpiritualTrackingQueries";
import {
  SpiritualTrackingAttributes,
  SpiritualTrackingResource,
} from "@/modules/spiritual-tracking/types";
import { cn } from "cn";
import { useTranslation, type TFunction } from "@/context/i18n-context";

const MAX_SCORE = 30;

function getScoreLevel(
  score: number,
  t: TFunction,
): { label: string; colorClass: string; indicatorColor: string } {
  if (score >= 25) {
    return {
      label: t("spiritual_tracking_page.levels.leader"),
      colorClass:
        "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-300/60 dark:border-purple-800",
      indicatorColor: "bg-purple-500 dark:bg-purple-400",
    };
  }
  if (score >= 18) {
    return {
      label: t("spiritual_tracking_page.levels.mature"),
      colorClass:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-300/60 dark:border-emerald-800",
      indicatorColor: "bg-emerald-500 dark:bg-emerald-400",
    };
  }
  if (score >= 10) {
    return {
      label: t("spiritual_tracking_page.levels.growing"),
      colorClass:
        "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-300/60 dark:border-amber-800",
      indicatorColor: "bg-amber-500 dark:bg-amber-400",
    };
  }
  return {
    label: t("spiritual_tracking_page.levels.new_believer"),
    colorClass:
      "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-300/60 dark:border-blue-800",
    indicatorColor: "bg-blue-500 dark:bg-blue-400",
  };
}

interface BreakdownItemDef {
  key: keyof SpiritualTrackingAttributes["spiritual_breakdown"];
  labelKey: string;
  icon: React.ReactNode;
  max: number;
}

const breakdownItems: BreakdownItemDef[] = [
  {
    key: "seniority",
    labelKey: "spiritual_tracking_page.breakdown.seniority",
    icon: <Calendar className="size-3 shrink-0" />,
    max: 15,
  },
  {
    key: "baptized",
    labelKey: "spiritual_tracking_page.breakdown.baptized",
    icon: <Droplets className="size-3 shrink-0" />,
    max: 5,
  },
  {
    key: "team",
    labelKey: "spiritual_tracking_page.breakdown.team",
    icon: <Users className="size-3 shrink-0" />,
    max: 5,
  },
  {
    key: "event_attendance",
    labelKey: "spiritual_tracking_page.breakdown.event_attendance",
    icon: <Star className="size-3 shrink-0" />,
    max: 5,
  },
  {
    key: "service_attendance",
    labelKey: "spiritual_tracking_page.breakdown.service_attendance",
    icon: <ChurchIcon className="size-3 shrink-0" />,
    max: 5,
  },
  {
    key: "pastor",
    labelKey: "spiritual_tracking_page.breakdown.pastor",
    icon: <UserCheck className="size-3 shrink-0" />,
    max: 5,
  },
  {
    key: "church_responsible",
    labelKey: "spiritual_tracking_page.breakdown.church_responsible",
    icon: <Trophy className="size-3 shrink-0" />,
    max: 5,
  },
];

function MemberCard({
  member,
  rank,
}: {
  member: SpiritualTrackingResource;
  rank: number;
}) {
  const { t } = useTranslation();
  const { attributes } = member;
  const level = getScoreLevel(attributes.spiritual_score, t);
  const scorePercent = Math.min(
    (attributes.spiritual_score / MAX_SCORE) * 100,
    100,
  );

  const isTopThree = rank <= 3;
  const rankBorderColor =
    rank === 1
      ? "border-l-amber-500"
      : rank === 2
        ? "border-l-slate-400"
        : rank === 3
          ? "border-l-orange-500"
          : "border-l-transparent";

  return (
    <Card
      className={cn(
        "transition-all duration-200 border-l-4 hover:shadow-md",
        rankBorderColor,
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3.5">
          {/* Rank badge */}
          <div
            className={cn(
              "shrink-0 size-8 rounded-full flex items-center justify-center text-xs font-bold border",
              rank === 1
                ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700"
                : rank === 2
                  ? "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700"
                  : rank === 3
                    ? "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-700"
                    : "bg-muted text-muted-foreground border-border/50",
            )}
          >
            {isTopThree ? <Trophy className="size-4" /> : rank}
          </div>

          {/* User Avatar */}
          <UserAvatar
            name={attributes.full_name}
            className="size-9 shrink-0 mt-0.5"
          />

          <div className="flex-1 min-w-0 flex flex-col gap-2">
            {/* Header info */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <h3 className="font-semibold text-sm text-foreground truncate">
                  {attributes.full_name}
                </h3>
                {attributes.is_pastor && (
                  <Badge
                    variant="outline"
                    className="text-xs text-purple-700 border-purple-300 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800"
                  >
                    {t("spiritual_tracking_page.member_card.pastor")}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Badge
                  variant="outline"
                  className={cn("text-xs font-medium", level.colorClass)}
                >
                  {level.label}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs font-normal",
                    attributes.status === "active"
                      ? "text-emerald-700 border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                      : "text-muted-foreground border-border",
                  )}
                >
                  {attributes.status === "active"
                    ? t("spiritual_tracking_page.member_card.active")
                    : t("spiritual_tracking_page.member_card.inactive")}
                </Badge>
              </div>
            </div>

            {/* Score & Progress */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Flame className="size-3.5 text-orange-500 shrink-0" />
                  {t("spiritual_tracking_page.member_card.score_label")}
                </span>
                <span className="font-bold text-foreground tabular-nums">
                  {attributes.spiritual_score.toFixed(1)} / {MAX_SCORE}{" "}
                  {t("spiritual_tracking_page.stats.pts")}
                </span>
              </div>
              <Progress
                value={scorePercent}
                className="h-2 bg-muted/60"
                indicatorClassName={level.indicatorColor}
              />
            </div>

            {/* Breakdown pills */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {breakdownItems.map(({ key, labelKey, icon }) => {
                const val = attributes.spiritual_breakdown[key];
                if (val === 0) return null;
                const label = t(labelKey);
                return (
                  <span
                    key={key}
                    className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-muted/70 text-muted-foreground border border-border/40 font-medium"
                    title={label}
                  >
                    {icon}
                    <span>
                      {label}: {val.toFixed(1)}
                    </span>
                  </span>
                );
              })}
              {attributes.baptized && (
                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800 font-medium">
                  <Droplets className="size-3 shrink-0" />
                  {t("spiritual_tracking_page.member_card.baptized_badge")}
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3.5">
              <Skeleton className="size-8 rounded-full shrink-0" />
              <Skeleton className="size-9 rounded-full shrink-0" />
              <div className="flex-1 flex flex-col gap-2">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-5 w-20" />
                </div>
                <Skeleton className="h-2 w-full" />
                <div className="flex gap-1.5">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function SpiritualTrackingPage() {
  const { t } = useTranslation();
  const [church_id, setChurchId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading, isFetching } = useSpiritualTracking(
    { church_id: church_id ?? undefined },
    { enabled: !!church_id },
  );

  const members = useMemo(() => data?.data ?? [], [data]);

  const filtered = useMemo(() => {
    return members.filter((m) => {
      const matchesSearch = m.attributes.full_name
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || m.attributes.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [members, search, statusFilter]);

  const stats = useMemo(() => {
    const total = members.length;
    const baptized = members.filter((m) => m.attributes.baptized).length;
    const active = members.filter(
      (m) => m.attributes.status === "active",
    ).length;
    const avgScore =
      total > 0
        ? members.reduce((acc, m) => acc + m.attributes.spiritual_score, 0) /
          total
        : 0;
    const activePct = total > 0 ? Math.round((active / total) * 100) : 0;
    const baptizedPct = total > 0 ? Math.round((baptized / total) * 100) : 0;
    return { total, baptized, active, avgScore, activePct, baptizedPct };
  }, [members]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary shrink-0" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {t("spiritual_tracking_page.title")}
            </h1>
          </div>
          <p className="text-muted-foreground text-sm">
            {t("spiritual_tracking_page.description")}
          </p>
        </div>
      </div>

      {/* Church selector toolbar */}
      <Card className="border border-border/80 shadow-2xs">
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground shrink-0">
              <ChurchIcon className="size-4 text-primary" />
              <span>{t("spiritual_tracking_page.select_church_label")}</span>
            </div>
            <ChruchComboboxField
              type="openField"
              placeholder={t(
                "spiritual_tracking_page.select_church_placeholder",
              )}
              emptyMessage={t("spiritual_tracking_page.no_churches_available")}
              value={church_id}
              onChange={(val) => setChurchId(val ?? null)}
              className="w-full sm:w-72"
            />
            {church_id && (
              <span className="text-xs text-muted-foreground font-medium">
                {isFetching
                  ? t("spiritual_tracking_page.updating")
                  : `${stats.total} ${stats.total !== 1 ? t("spiritual_tracking_page.member_plural") : t("spiritual_tracking_page.member_single")}`}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Empty state — no church selected */}
      {!church_id && (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ChurchIcon className="size-6 text-muted-foreground" />
            </EmptyMedia>
            <EmptyTitle>
              {t("spiritual_tracking_page.empty_church_title")}
            </EmptyTitle>
            <EmptyDescription>
              {t("spiritual_tracking_page.empty_church_description")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {church_id && (
        <>
          {/* Stats cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border border-border/80 shadow-2xs">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("spiritual_tracking_page.stats.total_members")}
                </CardTitle>
                <div className="size-8 rounded-lg bg-muted/60 flex items-center justify-center text-muted-foreground shrink-0">
                  <Users className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="flex items-baseline gap-2">
                    <div className="text-2xl font-bold text-foreground">
                      {stats.total}
                    </div>
                    <span className="text-xs text-muted-foreground font-normal">
                      {t("spiritual_tracking_page.stats.registered")}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border border-border/80 shadow-2xs">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("spiritual_tracking_page.stats.active")}
                </CardTitle>
                <div className="size-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Heart className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="flex items-baseline gap-2">
                    <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      {stats.active}
                    </div>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      ({stats.activePct}%)
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border border-border/80 shadow-2xs">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("spiritual_tracking_page.stats.baptized")}
                </CardTitle>
                <div className="size-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                  <Droplets className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="flex items-baseline gap-2">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {stats.baptized}
                    </div>
                    <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                      ({stats.baptizedPct}%)
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border border-border/80 shadow-2xs">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("spiritual_tracking_page.stats.avg_score")}
                </CardTitle>
                <div className="size-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                  <TrendingUp className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="flex items-baseline gap-2">
                    <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                      {stats.avgScore.toFixed(1)}
                    </div>
                    <span className="text-xs text-muted-foreground font-normal">
                      / {MAX_SCORE} {t("spiritual_tracking_page.stats.pts")}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Filters & Search Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder={t(
                  "spiritual_tracking_page.filters.search_placeholder",
                )}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue
                  placeholder={t("spiritual_tracking_page.filters.status")}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {t("spiritual_tracking_page.filters.all_statuses")}
                </SelectItem>
                <SelectItem value="active">
                  {t("spiritual_tracking_page.filters.active")}
                </SelectItem>
                <SelectItem value="inactive">
                  {t("spiritual_tracking_page.filters.inactive")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Score level legend */}
          <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg bg-muted/30 border border-border/50 text-xs">
            <span className="font-semibold text-muted-foreground shrink-0 mr-1">
              {t("spiritual_tracking_page.levels.title")}
            </span>
            {[
              {
                label: t("spiritual_tracking_page.levels.new_believer"),
                color:
                  "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800",
                range: "0 – 10 pts",
              },
              {
                label: t("spiritual_tracking_page.levels.growing"),
                color:
                  "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800",
                range: "10 – 18 pts",
              },
              {
                label: t("spiritual_tracking_page.levels.mature"),
                color:
                  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
                range: "18 – 25 pts",
              },
              {
                label: t("spiritual_tracking_page.levels.leader"),
                color:
                  "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800",
                range: "25+ pts",
              },
            ].map(({ label, color, range }) => (
              <Badge
                key={label}
                variant="outline"
                className={cn("font-medium", color)}
              >
                {label}{" "}
                <span className="opacity-70 font-normal ml-1">({range})</span>
              </Badge>
            ))}
          </div>

          {/* Member list */}
          {isLoading ? (
            <LoadingSkeleton />
          ) : filtered.length === 0 ? (
            <Empty className="py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Search className="size-6 text-muted-foreground" />
                </EmptyMedia>
                <EmptyTitle>
                  {t("spiritual_tracking_page.empty_results_title")}
                </EmptyTitle>
                <EmptyDescription>
                  {t("spiritual_tracking_page.empty_results_description")}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                <span>
                  {t("spiritual_tracking_page.list.showing")
                    .replace("{filtered}", String(filtered.length))
                    .replace("{total}", String(members.length))}
                </span>
                <span>{t("spiritual_tracking_page.list.sorted_by")}</span>
              </div>
              <div className="flex flex-col gap-2.5">
                {filtered.map((member, index) => (
                  <MemberCard
                    key={member.id}
                    member={member}
                    rank={index + 1}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
