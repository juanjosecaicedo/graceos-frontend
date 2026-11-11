"use client";

import { use } from "react";
import { PublicRespondContent } from "@/modules/daily-verses/components/PublicRespondContent";

export default function PublicDailyVerseRespondPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  return <PublicRespondContent token={token} />;
}

