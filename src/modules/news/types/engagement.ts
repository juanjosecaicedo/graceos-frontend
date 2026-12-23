export interface NewsEngagement {
  likes_count: number;
  comments_count: number;
  shares_count: number;
  is_liked: boolean;
  is_saved: boolean;
  liked_by: string[];
}

export interface NewsComment {
  id: number;
  news_id: number;
  parent_id: number | null;
  body: string;
  author: {
    name: string;
    initials: string;
    color: string | null;
    avatar_url: string | null;
    is_staff: boolean;
  };
  likes_count: number;
  is_liked: boolean;
  is_mine: boolean;
  is_hidden: boolean;
  created_at: string;
  replies: NewsComment[];
}

export interface NewsCommentsResponse {
  data: NewsComment[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    comments_enabled: boolean;
  };
}

export interface PostNewsCommentData {
  body: string;
  parent_id?: number | null;
}

export interface NewsUnansweredComment {
  id: number;
  news_id: number;
  news_title: string;
  author_name: string;
  body: string;
  created_at: string;
}

export interface NewsSummary {
  total: number;
  categories: Record<string, number>;
  saved: number;
  unanswered_comments: NewsUnansweredComment[];
  top: { id: number; title: string; likes_count: number; comments_count: number }[];
}

/** Comment the person is about to answer. */
export interface NewsReplyTarget {
  id: number;
  name: string;
}
