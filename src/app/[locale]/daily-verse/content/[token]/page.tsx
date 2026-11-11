"use client";

import { use } from "react";
import { PublicContentFormContent } from "@/modules/daily-verses/components/PublicContentFormContent";

export default function PublicDailyVerseContentPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  return <PublicContentFormContent token={token} />;
}

