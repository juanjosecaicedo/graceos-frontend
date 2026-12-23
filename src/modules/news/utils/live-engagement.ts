import { NewsAttributes, NewsLiveEvent } from "../types";

/** Names shown next to the likes, the person looking left out. */
const NAMES_SHOWN = 2;

/** Totals that came through the WebSocket, as this person should see them. */
export function liveEngagement(attrs: NewsAttributes, event: NewsLiveEvent, user_id?: string | number): Partial<NewsAttributes> {
  const likes_count = event.likes_count ?? attrs.likes_count;
  const others = Math.max(0, likes_count - (attrs.is_liked ? 1 : 0));
  const names = event.liked_by
    ? event.liked_by.filter((liker) => liker.id !== `user-${user_id}`).map((liker) => liker.name)
    : attrs.liked_by;

  return {
    likes_count,
    comments_count: event.comments_count ?? attrs.comments_count,
    shares_count: event.shares_count ?? attrs.shares_count,
    liked_by: names.slice(0, Math.min(NAMES_SHOWN, others)),
  };
}
