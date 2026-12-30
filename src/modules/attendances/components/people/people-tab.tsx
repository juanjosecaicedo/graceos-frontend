"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useAttendancePeople } from "../../hooks/useAttendanceQueries";
import { PEOPLE_FILTERS, type PeopleFilter } from "../../types/gatherings";
import { FilterButtons } from "../filter-buttons";
import { LoadError } from "../load-error";
import { PersonRow } from "./person-row";

const SCHEMA = {
  filter: { type: "string", defaultValue: "stopped", allowedValues: PEOPLE_FILTERS },
  search: { type: "string" },
} as const;

export function PeopleTab() {
  const { t } = useTranslation();
  const { filters: url, setFilters } = useTableUrlState({ schema: SCHEMA });
  const [text, setText] = useState(url.search);
  const [filter, setFilter] = useState(url.filter as PeopleFilter);
  const search = url.search;
  const { data, isError, isFetching, isPlaceholderData, hasNextPage, fetchNextPage, refetch } = useAttendancePeople({
    filter: url.filter as PeopleFilter,
    search: search || undefined,
  });

  // Los dos van juntos a la URL: por separado, uno pisaría al otro.
  useEffect(() => {
    const next = { filter, search: text.trim() };
    if (next.filter === url.filter && next.search === url.search) return;
    const timer = setTimeout(() => setFilters(next), next.search === url.search ? 0 : 300);
    return () => clearTimeout(timer);
  }, [filter, text, url.filter, url.search, setFilters]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <Input
          type="search"
          aria-label={t("attendances.people.search")}
          placeholder={t("attendances.people.search")}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="h-11 w-full bg-card sm:h-10 sm:w-80"
        />
        <FilterButtons
          label={t("attendances.people.filter")}
          options={PEOPLE_FILTERS.map((value) => ({ value, label: t(`attendances.people.filters.${value}`), count: data?.counts[value] }))}
          value={filter}
          onChange={setFilter}
        />
      </div>
      {isError && <LoadError message={t("attendances.people.error")} onRetry={() => refetch()} />}
      {!data && !isError && <Skeleton className="h-96 rounded-xl" />}
      {data && data.people.length === 0 && (
        <p className="rounded-xl bg-card p-5 text-pretty text-muted-foreground ring-1 ring-foreground/10">
          {t(search ? "attendances.people.no_match" : `attendances.people.empty.${url.filter}`)}
        </p>
      )}
      {data && data.people.length > 0 && (
        <>
          <p className="text-muted-foreground">{t("attendances.people.weeks_legend")}</p>
          <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10 aria-busy:opacity-60" aria-busy={isPlaceholderData}>
            {data.people.map((person) => <PersonRow key={person.id} id={person.id} person={person.attributes} />)}
          </ul>
        </>
      )}
      {hasNextPage && (
        <Button variant="outline" className="h-11 self-start sm:h-10" disabled={isFetching} onClick={() => fetchNextPage()}>
          {t("attendances.people.more")}
        </Button>
      )}
    </div>
  );
}
