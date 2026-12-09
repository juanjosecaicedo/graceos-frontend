"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { GroupCompetitionResource } from "../../../types";
import { CompetitionStandings } from "../competition-standings";
import { CompetitionCandidatesTab } from "./competition-candidates-tab";
import { CompetitionDetailHeader } from "./competition-detail-header";
import { CompetitionRoundsTab } from "./competition-rounds-tab";
import { CompetitionStages } from "./competition-stages";

/** Detail of a competition: header, stages and tabs for candidates, round questions and standings. */
export function CompetitionDetail({ competition }: { competition: GroupCompetitionResource }) {
  const { t } = useTranslation();
  const c = competition.attributes;
  const tabs = c.has_representatives ? (["votes", "questions", "standings"] as const) : (["standings"] as const);
  const first = c.stage === "active" || c.stage === "finished" ? "standings" : tabs[0];
  const [tab, setTab] = useState<string>(first);

  return (
    <div className="flex flex-col gap-6">
      <CompetitionDetailHeader competition={competition} />
      <CompetitionStages competition={c} />
      <Tabs value={tab} onValueChange={setTab} className="flex flex-col gap-4">
        {tabs.length > 1 && (
          <TabsList>
            {tabs.map((key) => <TabsTrigger key={key} value={key}>{t(`daily_challenges.competitions.detail.tabs.${key}`)}</TabsTrigger>)}
          </TabsList>
        )}
        {c.has_representatives && (
          <>
            <TabsContent value="votes"><CompetitionCandidatesTab competition={competition} /></TabsContent>
            <TabsContent value="questions"><CompetitionRoundsTab competition={competition} /></TabsContent>
          </>
        )}
        <TabsContent value="standings"><CompetitionStandings competition={c} /></TabsContent>
      </Tabs>
    </div>
  );
}
