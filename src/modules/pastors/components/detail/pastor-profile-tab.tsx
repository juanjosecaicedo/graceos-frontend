"use client"

import { BookOpen, Calendar, IdCard, Landmark } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslation } from "@/context/i18n-context"
import { sanitizeHtml } from "@/lib/sanitize-html"
import { PastorAttributes } from "@/modules/pastors/types"
import { PastorInfoRow } from "./pastor-info-row"

export function PastorProfileTab({ attrs }: { attrs: PastorAttributes }) {
  const { t, locale } = useTranslation()
  const dateLocale = locale === "en" ? "en-US" : "es-CO"

  return (
    <div className="flex flex-col gap-4 pt-2">
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <IdCard className="size-4 text-primary" />
            {t("pastors.detail.credentials")}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <PastorInfoRow icon={<IdCard className="size-4" />} label={t("pastors.detail.credential_number")} value={attrs.credential_number} />
          <PastorInfoRow
            icon={<Calendar className="size-4" />}
            label={t("pastors.detail.credential_expiry")}
            value={attrs.credential_expiry_date ? new Date(attrs.credential_expiry_date).toLocaleDateString(dateLocale, { year: "numeric", month: "long", day: "numeric" }) : null}
          />
          <PastorInfoRow
            icon={<Calendar className="size-4" />}
            label={t("pastors.detail.ordination_date")}
            value={attrs.ordination_date ? new Date(attrs.ordination_date).toLocaleDateString(dateLocale, { year: "numeric", month: "long", day: "numeric" }) : null}
          />
          <PastorInfoRow icon={<Landmark className="size-4" />} label={t("pastors.detail.ordination_church")} value={attrs.ordination_church} />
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
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(attrs.bio) }}
            />
          </CardContent>
        </Card>
      )}

      {attrs.notes && (
        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="pb-3 border-b border-border/60"><CardTitle className="text-sm font-bold">{t("pastors.detail.internal_notes")}</CardTitle></CardHeader>
          <CardContent className="pt-4"><p className="text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">{attrs.notes}</p></CardContent>
        </Card>
      )}

      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/60"><CardTitle className="text-sm font-bold">{t("pastors.detail.record")}</CardTitle></CardHeader>
        <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <PastorInfoRow icon={<Calendar className="size-4" />} label={t("pastors.detail.created")} value={attrs.created_at} />
          <PastorInfoRow icon={<Calendar className="size-4" />} label={t("pastors.detail.updated")} value={attrs.updated_at} />
        </CardContent>
      </Card>
    </div>
  )
}

