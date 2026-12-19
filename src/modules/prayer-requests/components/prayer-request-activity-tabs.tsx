"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { PrayerRequestResource } from "../types";
import { PrayerRequestEncouragementsPanel } from "./prayer-request-encouragements-panel";
import { PrayerRequestPrayersPanel } from "./prayer-request-prayers-panel";
import { PrayerRequestUpdatesPanel } from "./prayer-request-updates-panel";

interface Props {
  request: PrayerRequestResource;
  formatDate: (val: string | null | undefined) => string;
}

/** Encouragements (with moderation), the author's updates and who prays. */
export function PrayerRequestActivityTabs({ request, formatDate }: Props) {
  const { t } = useTranslation();
  const { encouragements_count, updates_count, prayers_count } = request.attributes;

  return (
    <Card>
      <CardContent className="pt-6">
        <Tabs defaultValue="encouragements">
          <TabsList>
            <TabsTrigger value="encouragements">
              {t("prayer_requests.activity.encouragements", { count: encouragements_count ?? 0 })}
            </TabsTrigger>
            <TabsTrigger value="updates">
              {t("prayer_requests.activity.updates", { count: updates_count ?? 0 })}
            </TabsTrigger>
            <TabsTrigger value="prayers">
              {t("prayer_requests.activity.prayers", { count: prayers_count ?? 0 })}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="encouragements" className="pt-2">
            <PrayerRequestEncouragementsPanel requestId={request.id} formatDate={formatDate} />
          </TabsContent>
          <TabsContent value="updates" className="pt-4">
            <PrayerRequestUpdatesPanel requestId={request.id} formatDate={formatDate} />
          </TabsContent>
          <TabsContent value="prayers" className="pt-2">
            <PrayerRequestPrayersPanel requestId={request.id} formatDate={formatDate} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
