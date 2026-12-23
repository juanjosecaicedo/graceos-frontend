import { __ } from "@/lib/i18n";
import { PublicNewsAttributes } from "../../types/public";
import { CATEGORY_COLORS } from "../../utils/news-helpers";

/** Category, church and date in one line. */
export async function PublicNewsMeta({ news, locale }: { news: PublicNewsAttributes; locale: string }) {
  const date = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-CO", {
    dateStyle: "long",
    timeZone: "America/Bogota",
  }).format(new Date(news.published_at));
  const known_category = news.category && news.category in CATEGORY_COLORS ? news.category : null;

  return (
    <p className="text-sm text-muted-foreground">
      {known_category && (
        <span className={`font-medium ${CATEGORY_COLORS[known_category].text}`}>
          {await __(`news.categories.${known_category}`, {}, locale)}
          {" · "}
        </span>
      )}
      {news.church_name && `${news.church_name} · `}
      <time dateTime={news.published_at}>{date}</time>
    </p>
  );
}
