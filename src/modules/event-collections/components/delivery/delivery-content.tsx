"use client";

import Link from "next/link";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { LoadError } from "@/modules/attendances/components/load-error";
import { BackLink } from "@/modules/sermons/components/back-link";
import { ListPagination } from "@/modules/sermons/components/list-pagination";
import { useDeliveryMethods } from "../../hooks/useDeliveryMethods";
import { DeliveryRow } from "./delivery-row";

const URL_OPTIONS = { schema: {}, defaultPageSize: 20, allowedPageSizes: [20] };

export function DeliveryContent() {
  const { t, locale } = useTranslation();
  const { page, perPage, setPage } = useTableUrlState(URL_OPTIONS);
  const { data, isError, refetch } = useDeliveryMethods({ page, per_page: perPage });

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 text-sm">
      <header className="flex flex-col gap-2">
        <BackLink href={`/${locale}/event-collections`} label={t("eventCollections.title")} />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("eventCollections.delivery.title")}</h1>
            <p className="mt-1 text-pretty text-muted-foreground">{t("eventCollections.delivery.description")}</p>
          </div>
          <PermissionGuard permissions={[PERMISSIONS.EVENT_COLLECTIONS.CREATE]}>
            <Button asChild className="h-11 w-full px-4 font-semibold sm:w-auto"><Link href={`/${locale}/event-collections/delivery/create`}>{t("eventCollections.delivery.new")}</Link></Button>
          </PermissionGuard>
        </div>
      </header>
      {isError && <LoadError message={t("eventCollections.delivery.error")} onRetry={() => refetch()} />}
      {!data && !isError && <Skeleton className="h-52 rounded-xl" />}
      {data?.data.length === 0 && <p className="text-base text-muted-foreground">{t("eventCollections.delivery.empty")}</p>}
      {data && data.data.length > 0 && (
        <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
          {data.data.map((method) => <DeliveryRow key={method.id} method={method} />)}
        </ul>
      )}
      {data && <ListPagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={setPage} />}
    </div>
  );
}
