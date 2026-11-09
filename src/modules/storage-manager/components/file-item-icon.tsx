"use client";

import { FileItem } from "../types/items";
import { getCategory, CategoryIcon } from "./file-preview-dialog";

export function FileItemIcon({ item }: { item: FileItem }) {
  const cat = getCategory(item.file_type);
  if (cat === "image") {
    return (
      <div className="size-9 shrink-0 rounded overflow-hidden border bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.url}
          alt={item.name}
          className="size-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
            (e.currentTarget.nextSibling as HTMLElement | null)?.removeAttribute("hidden");
          }}
        />
        <CategoryIcon type={item.file_type} className="size-5 text-muted-foreground hidden" />
      </div>
    );
  }
  return <CategoryIcon type={item.file_type} className="size-5 shrink-0 text-muted-foreground" />;
}

