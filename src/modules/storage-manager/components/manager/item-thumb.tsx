"use client";

import { Folder } from "lucide-react";
import { cn } from "@/lib/utils";
import { CategoryIcon, getCategory } from "../file-preview/file-preview-helpers";
import type { StorageItem } from "../../types/items";

const DEFAULT_FOLDER_COLOR = "#3b82f6";

/** Square tile for list rows (sm) and grid cards (lg): colored folder, image thumbnail or type icon. */
export function ItemThumb({ item, size = "sm" }: { item: StorageItem; size?: "sm" | "lg" }) {
  const box = size === "sm" ? "size-9 rounded-lg" : "h-28 w-full";
  const icon = size === "sm" ? "size-[18px]" : "size-9";

  if (item.type === "folder") {
    return (
      <span className={cn(box, "flex shrink-0 items-center justify-center bg-muted/60")}>
        <Folder className={icon} style={{ color: item.color || DEFAULT_FOLDER_COLOR }} aria-hidden />
      </span>
    );
  }

  const category = getCategory(item.file_type);
  if (category === "image" && item.url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- signed S3 URLs, not optimizable by next/image
      <img src={item.url} alt="" loading="lazy" className={cn(box, "shrink-0 object-cover bg-muted")} />
    );
  }

  return (
    <span
      className={cn(
        box,
        "flex shrink-0 items-center justify-center",
        category === "video" ? "bg-zinc-800 text-zinc-100" : "bg-muted/60 text-muted-foreground"
      )}
    >
      <CategoryIcon type={item.file_type} className={icon} />
    </span>
  );
}
