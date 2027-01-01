"use client";

import Link from "next/link";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { LoadError } from "@/modules/attendances/components/load-error";
import { ListPagination } from "@/modules/sermons/components/list-pagination";
import { useCollections } from "../../hooks/useCollections";
import { SearchBox } from "../search-box";
import { CollectionGroup } from "./collection-group";

const URL_OPTIONS = { schema: {}, defaultPageSize: 20, allowedPageSizes: [20] };

export function CollectionsContent() {
  const { t, locale } = useTranslation();
  const { search, page, perPage, setSearch, setPage } = useTableUrlState(URL_OPTIONS);
  const { data, isError, isPlaceholderData, refetch } = useCollections({ search: search || undefined, page, per_page: perPage });
  const isEmpty = !search && data?.meta.total === 0;
  const newButton = (
    <PermissionGuard permissions={[PERMISSIONS.EVENT_COLLECTIONS.CREATE]}>
      <Button asChild className="h-11 w-full px-4 font-semibold sm:w-auto"><Link href={`/${locale}/event-collections/create`}>{t("eventCollections.list.new")}</Link></Button>
    </PermissionGuard>
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 text-sm">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">{t("eventCollections.title")}</h1>
        <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
          <Button asChild variant="outline" className="h-11 w-full px-4 font-semibold sm:w-auto"><Link href={`/${locale}/event-collections/delivery`}>{t("eventCollections.delivery.title")}</Link></Button>
          {!isEmpty && newButton}
        </div>
      </header>
      {isEmpty && (
        <section className="flex max-w-md flex-col items-start gap-3 py-8">
          <h2 className="text-xl font-semibold tracking-tight text-balance">{t("eventCollections.list.empty_title")}</h2>
          <p className="mb-2 text-base text-pretty text-muted-foreground">{t("eventCollections.list.empty_description")}</p>
          {newButton}
        </section>
      )}
      {!isEmpty && <SearchBox label={t("eventCollections.list.search")} value={search} onChange={setSearch} />}
      {isError && <LoadError message={t("eventCollections.list.error")} onRetry={() => refetch()} />}
      {!data && !isError && <Skeleton className="h-72 rounded-xl" />}
      {data && search && data.meta.total === 0 && <p className="text-muted-foreground">{t("eventCollections.list.no_match")}</p>}
      {data && (
        <div className="flex flex-col gap-6 aria-busy:opacity-60" aria-busy={isPlaceholderData}>
          <CollectionGroup title={t("eventCollections.list.open")} collections={data.data.filter(({ attributes }) => attributes.is_active)} />
          <CollectionGroup title={t("eventCollections.list.closed")} collections={data.data.filter(({ attributes }) => !attributes.is_active)} />
          <ListPagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
