import { NewsEngagement } from "./engagement";

/** What the API broadcasts on the "news" channel (App\Events\NewsChanged). */
export type NewsLiveEvent = {
  id: number;
  change: "engagement" | "comments" | "entry" | "removed";
  /** Null when the entry is not for the whole network: only the totals come. */
  liked_by?: { id: string; name: string }[] | null;
} & Partial<Pick<NewsEngagement, "likes_count" | "comments_count" | "shares_count">>;
