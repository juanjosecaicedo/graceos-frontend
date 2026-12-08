"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { StorageProvider, useStorage } from "../../context/storage-context";
import { StorageSidebar } from "./storage-sidebar";
import { StorageBrowser } from "./storage-browser";
import { DetailsPanel } from "./details-panel";
import { DetailsSheet } from "./details-sheet";
import { StorageDialogs } from "./storage-dialogs";

/** Width where tree, listing and details fit side by side next to the app sidebar. */
const WIDE = 1280;

/** Folder tree | listing | details. Narrower screens get the details as a sheet. */
export function StorageManagerLayout() {
  const compact = useIsMobile(WIDE);
  const { selection } = useStorage();
  const showColumn = !compact && selection.focused?.type === "file";

  return (
    <>
      <div
        className={cn(
          "grid items-start gap-4 lg:grid-cols-[220px_minmax(0,1fr)]",
          showColumn && "xl:grid-cols-[220px_minmax(0,1fr)_300px]"
        )}
      >
        <StorageSidebar />
        <StorageBrowser />
        {showColumn && <DetailsPanel />}
      </div>
      {compact && <DetailsSheet />}
      <StorageDialogs />
    </>
  );
}

export { StorageProvider };
