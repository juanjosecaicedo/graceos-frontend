import { NewsAttributes } from "../types";

type Translate = (key: string, params?: Record<string, string | number>) => string;

type Countable = "likes" | "comments" | "shares";

export function countLabelKey(what: Countable, count: number): string {
  return `news.counts.${what}_${count === 1 ? "one" : "other"}`;
}

export function countLabel(t: Translate, what: Countable, count: number): string {
  return t(countLabelKey(what, count), { count });
}

/** "Le gusta a ti, Marta y 22 más". */
export function likesLabel(t: Translate, attrs: NewsAttributes): string {
  if (!attrs.likes_count) return t("news.likes.none");

  const names = [...(attrs.is_liked ? [t("news.likes.you")] : []), ...attrs.liked_by].slice(0, 2);
  if (names.length === 0) return countLabel(t, "likes", attrs.likes_count);

  const others = attrs.likes_count - names.length;
  if (others > 0) return t("news.likes.names_and_more", { names: names.join(", "), others });
  return t("news.likes.names", { names: names.join(` ${t("news.likes.and")} `) });
}
