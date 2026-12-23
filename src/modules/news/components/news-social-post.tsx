"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { NewsReplyTarget, NewsResource } from "@/modules/news/types";
import { NewsComments } from "./comments/news-comments";
import { NewsDraftBar } from "./news-draft-bar";
import { NewsPostBody } from "./news-post-body";
import { NewsPostHeader } from "./news-post-header";
import { NewsSocialActions } from "./news-social-actions";

export interface NewsPostHandlers {
  onEdit: () => void;
  onDelete: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  onArchive: () => void;
  isActing: boolean;
}

interface NewsSocialPostProps extends NewsPostHandlers {
  item: NewsResource;
  onOpenImage: (url: string, title: string) => void;
  startOpen?: boolean;
  replyTo?: NewsReplyTarget;
}

export function NewsSocialPost({ item, onOpenImage, startOpen = false, replyTo, ...handlers }: NewsSocialPostProps) {
  const [commentsOpen, setCommentsOpen] = useState(startOpen);
  const isPublished = item.attributes.status === "published";

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <NewsPostHeader item={item} {...handlers} />
      <NewsPostBody item={item} onOpenImage={onOpenImage} />
      {isPublished ? (
        <>
          <NewsSocialActions
            item={item}
            commentsOpen={commentsOpen}
            onToggleComments={() => setCommentsOpen((open) => !open)}
          />
          {commentsOpen && <NewsComments item={item} initialReply={replyTo} />}
        </>
      ) : (
        <NewsDraftBar isActing={handlers.isActing} onPublish={handlers.onPublish} />
      )}
    </Card>
  );
}
