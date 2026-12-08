import type { FolderTreFlat } from "../types/folders";

/** Ids of the given folders and everything under them, from the flattened (depth-first) tree. */
export function blockedFolderIds(nodes: FolderTreFlat[], folderIds: string[]): Set<string> {
  const blocked = new Set<string>();
  let blockLevel: number | null = null;

  nodes.forEach((node) => {
    if (blockLevel !== null && node.level > blockLevel) {
      blocked.add(node.value);
      return;
    }
    blockLevel = null;
    if (folderIds.includes(node.value)) {
      blocked.add(node.value);
      blockLevel = node.level;
    }
  });

  return blocked;
}
