"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/data-table"
import { Plus } from "lucide-react"
import { usePermissions } from "@/components/auth/permission-guard"
import { useMembers } from "@/modules/members/hooks/useMembersQueries"
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations"
import { getVisitorColumns } from "./vistor-columns"
import { useTranslation } from "@/context/i18n-context"

export default function VisitorsContent() {
  const router = useRouter()
  const { hasPermission } = usePermissions()
  const { t } = useTranslation()
  const [search, setSearch] = useState<string | undefined>(undefined)

  const { data, isLoading, refetch } = useMembers({
    page: 1,
    perPage: 100,
    is_visitor: true,
    search,
  })

  const { destroy } = useMembersMutations()

  const canDelete = hasPermission("delete_members")

  const visitors = data?.data || []

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(id)
  }

  return (
    <DataTable
      columns={getVisitorColumns(t)}
      data={visitors}
      searchKey="id"
      searchPlaceholder={t("members.filters.search")}
      loading={isLoading}
      onDelete={canDelete ? handleDelete : undefined}
      showConfirmOnDelete={true}
      enableColumnVisibility={true}
      onRefresh={refetch}
      onSearchChange={setSearch}
      onRowClick={(row) => router.push(`/members/visitors/${row.id}`)}
      toolbar={
        <Button onClick={() => router.push("/members/visitors/create")}>
          <Plus className="mr-2 h-4 w-4" />
          {t("members.visitors.actions.new_visitor")}
        </Button>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage={t("members.visitors.messages.empty_message")}
    />
  )
}
