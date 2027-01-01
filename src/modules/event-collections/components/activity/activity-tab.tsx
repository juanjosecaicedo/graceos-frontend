"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { FilterButtons } from "@/modules/attendances/components/filter-buttons";
import { LoadError } from "@/modules/attendances/components/load-error";
import { ListPagination } from "@/modules/sermons/components/list-pagination";
import { ACTIVITY_FILTERS, type ActivityFilter, type useActivityUrl } from "../../hooks/useActivityUrl";
import { useCollectionAccess } from "../../hooks/useCollectionAccess";
import { useCollectionActivity } from "../../hooks/useCollections";
import type { CollectionResource } from "../../types";
import { SearchBox } from "../search-box";
import { ActivityRow } from "./activity-row";
import { ContributionForm } from "./contribution-form";

export function ActivityTab({ collection, url }: { collection: CollectionResource; url: ReturnType<typeof useActivityUrl> }) {
  const { t } = useTranslation();
  const access = useCollectionAccess(collection);
  const [isAdding, setIsAdding] = useState(false);
  const { search, page, perPage, filters, setSearch, setFilter, setPage } = url;
  const filter = filters.filter as ActivityFilter;
  const { data, isError, isPlaceholderData, refetch } = useCollectionActivity(collection.id, {
    filter: filter === "all" ? undefined : filter,
    search: search || undefined,
    page,
    per_page: perPage,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <FilterButtons
          label={t("eventCollections.activity.filter_label")}
          options={ACTIVITY_FILTERS.map((value) => ({ value, label: t(`eventCollections.activity.filters.${value}`) }))}
          value={filter}
          onChange={(value) => setFilter("filter", value)}
        />
        <SearchBox label={t("eventCollections.activity.search")} value={search} onChange={setSearch} />
        {access.canCreate && !isAdding && (
          <Button variant="outline" className="h-11 w-full font-semibold sm:ml-auto sm:h-10 sm:w-auto" onClick={() => setIsAdding(true)}>{t("eventCollections.activity.add_contribution")}</Button>
        )}
      </div>
      {isAdding && <ContributionForm collectionId={collection.id} onClose={() => setIsAdding(false)} />}
      {isError && <LoadError message={t("eventCollections.activity.error")} onRetry={() => refetch()} />}
      {!data && !isError && <Skeleton className="h-72 rounded-xl" />}
      {data?.data.length === 0 && (
        <p className="py-4 text-muted-foreground">{t(search ? "eventCollections.activity.no_match" : `eventCollections.activity.empty.${filter}`)}</p>
      )}
      {data && data.data.length > 0 && (
        <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10 aria-busy:opacity-60" aria-busy={isPlaceholderData}>
          {data.data.map(({ id, attributes }) => (
            <ActivityRow key={id} collectionId={collection.id} record={attributes} canPay={access.canCreate} canVoid={access.canVoid} />
          ))}
        </ul>
      )}
      {data && <ListPagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={setPage} />}
    </div>
  );
}
