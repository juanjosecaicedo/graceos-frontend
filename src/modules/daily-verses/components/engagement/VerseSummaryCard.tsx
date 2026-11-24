"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { sanitizeHtml } from "@/lib/sanitize-html";

const HTML_CLASSES =
  "text-sm leading-relaxed [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mb-1 [&_h3]:font-semibold [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1 [&_strong]:font-semibold [&_em]:italic [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground";

/** Read-only rendering of the optional summary (third story in the app). */
export function VerseSummaryCard({ html }: { html: string }) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("daily_verse.engagement.summary_title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={HTML_CLASSES} dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />
      </CardContent>
    </Card>
  );
}
