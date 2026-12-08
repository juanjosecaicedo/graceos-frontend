import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { FileKind } from "../types/items";
import type { StorageLayout, StorageSort, StorageView } from "../types/view";

const KINDS: FileKind[] = ["image", "video", "audio", "document", "other"];
const SORTS: StorageSort[] = ["name", "updated_at", "size"];

/** Folder, search, type, sort and layout live in the URL so links and back/forward work. */
export function useStorageUrlState() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const view = useMemo<StorageView>(() => {
    const type = params.get("type") as FileKind | null;
    const sort = params.get("sort") as StorageSort | null;
    return {
      folder_id: params.get("id"),
      search: params.get("q") ?? "",
      type: type && KINDS.includes(type) ? type : null,
      sort: sort && SORTS.includes(sort) ? sort : "name",
      layout: params.get("view") === "grid" ? "grid" : "list",
    };
  }, [params]);

  const update = useCallback(
    (changes: Record<string, string | null>, push = false) => {
      const next = new URLSearchParams(params.toString());
      Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
      const query = next.toString();
      const url = query ? `${pathname}?${query}` : pathname;
      if (push) router.push(url, { scroll: false });
      else router.replace(url, { scroll: false });
    },
    [params, pathname, router]
  );

  return {
    view,
    openFolder: (id: string | null) => update({ id, q: null, type: null }, true),
    setSearch: (q: string) => update({ q: q || null, type: null }),
    setType: (type: FileKind | null) => update({ type, q: null }),
    setSort: (sort: StorageSort) => update({ sort: sort === "name" ? null : sort }),
    setLayout: (layout: StorageLayout) => update({ view: layout === "grid" ? "grid" : null }),
  };
}
