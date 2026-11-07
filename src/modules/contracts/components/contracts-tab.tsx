"use client"

import { useState } from "react"
import { FileText, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"
import { useContracts } from "../hooks/useContracts"
import { useContractsMutations } from "../hooks/useContractsMutations"
import { ContractResource } from "../types"
import { ContractCard } from "./contract-card"
import { ContractDialogs } from "./contract-dialogs"

interface Props {
  parentType: "pastors" | "employees"
  parentId: string | number
  churchId?: number | null
}

export function ContractsTab({ parentType, parentId, churchId }: Props) {
  const { t } = useTranslation()
  const { data, isLoading } = useContracts(parentType, parentId)
  const { destroy } = useContractsMutations(parentType, parentId)

  const [createOpen, setCreateOpen] = useState(false)
  const [editContract, setEditContract] = useState<ContractResource | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const contracts = data?.data ?? []

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          {t("contracts.count", { count: contracts.length }).replace("{count}", String(contracts.length))}
        </p>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t("contracts.new")}
        </Button>
      </div>

      {contracts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground text-sm">
            <FileText className="mx-auto h-10 w-10 opacity-30 mb-2" />
            <p>{t("contracts.empty")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {contracts.map((c) => (
            <ContractCard key={c.id} contract={c} onEdit={setEditContract} onDelete={setDeleteId} />
          ))}
        </div>
      )}

      <ContractDialogs
        parentType={parentType}
        parentId={parentId}
        churchId={churchId}
        createOpen={createOpen}
        setCreateOpen={setCreateOpen}
        editContract={editContract}
        setEditContract={setEditContract}
        deleteId={deleteId}
        setDeleteId={setDeleteId}
        onDestroy={async (id) => { await destroy.mutateAsync(id) }}
      />
    </div>
  )
}
