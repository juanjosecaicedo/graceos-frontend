import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useChurchScope } from "@/modules/church-scope/context";
import type { SermonResource } from "../types";
import { formatSermonDate } from "../utils/date";

/** Textos de una prédica en los listados. */
export function useSermonSummary() {
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const { churchId, churches } = useChurchScope();
  const action = t(hasPermission(PERMISSIONS.SERMONS.EDIT) ? "sermons.list.edit" : "sermons.list.view");

  return ({ id, attributes: sermon }: SermonResource) => {
    // Con una sede activa todas las prédicas son de ella.
    const church = churchId ? undefined : churches.find((item) => item.id === sermon.church_id)?.name;
    const resources = [
      sermon.video_url && t("sermons.resources.video"),
      sermon.audio_url && t("sermons.resources.audio"),
      sermon.study_guide_url && t("sermons.resources.study_guide"),
    ].filter(Boolean);

    return {
      href: `/${locale}/sermons/${id}/edit`,
      action,
      detail: [sermon.speaker_name, sermon.scripture_reference, church].filter(Boolean).join(", "),
      series: sermon.series?.title ?? t("sermons.form.no_series"),
      date: formatSermonDate(sermon.preached_at, locale),
      resources: resources.length > 0 ? resources.join(", ") : t("sermons.resources.none"),
      views: sermon.views_count === 1 ? t("sermons.list.views_one") : t("sermons.list.views_many", { count: sermon.views_count }),
    };
  };
}
