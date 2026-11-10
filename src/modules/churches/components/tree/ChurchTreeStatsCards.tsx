"use client";

import { Building2, GitFork, Globe2, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  stats: {
    totalNodes: number;
    mainChurches: number;
    childChurches: number;
    missionFields: number;
    totalMembers: number;
  };
}

export function ChurchTreeStatsCards({ stats }: Props) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      <Card className="p-3.5 flex items-center gap-3 bg-card hover:bg-muted/30 transition-colors">
        <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground">{t("churches.tree.stats.total_nodes")}</p>
          <p className="text-xl font-bold">{stats.totalNodes}</p>
        </div>
      </Card>

      <Card className="p-3.5 flex items-center gap-3 bg-card hover:bg-muted/30 transition-colors">
        <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground">{t("churches.tree.stats.churches")}</p>
          <p className="text-xl font-bold">{stats.mainChurches}</p>
        </div>
      </Card>

      <Card className="p-3.5 flex items-center gap-3 bg-card hover:bg-muted/30 transition-colors">
        <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
          <GitFork className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground">{t("churches.tree.stats.child_churches")}</p>
          <p className="text-xl font-bold">{stats.childChurches}</p>
        </div>
      </Card>

      <Card className="p-3.5 flex items-center gap-3 bg-card hover:bg-muted/30 transition-colors">
        <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
          <Globe2 className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground">{t("churches.tree.stats.mission_fields")}</p>
          <p className="text-xl font-bold">{stats.missionFields}</p>
        </div>
      </Card>

      <Card className="p-3.5 flex items-center gap-3 bg-card hover:bg-muted/30 transition-colors col-span-2 sm:col-span-1">
        <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground">{t("churches.tree.stats.total_members")}</p>
          <p className="text-xl font-bold">{stats.totalMembers}</p>
        </div>
      </Card>
    </div>
  );
}
