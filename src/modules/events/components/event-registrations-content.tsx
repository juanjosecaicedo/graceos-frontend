'use client'

import { useState, useMemo } from "react"
import Link from "next/link"
import { useEventRegistrations } from "@/modules/events/hooks/useEventRegistrations"
import { useEventRegistrationMutations } from "@/modules/events/hooks/useEventRegistrationMutations"
import { useEvents } from "@/modules/events/hooks/useEvents"
import { EventRegistration, EventRegistrationFilters } from "@/modules/events/types"
import { getEventRegistrationsColumns } from "@/modules/events/components/event-registrations-columns"
import { RegistrationPaymentModal } from "@/modules/events/components/registration-payment-modal"
import { CreateRegistrationDialog } from "@/modules/events/components/create-registration-dialog"
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard"
import { PERMISSIONS } from "@/lib/permissions"
import { DataTable } from "@/components/data-table"
import { useTranslation } from "@/context/i18n-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { eventRegistrationsApi } from "@/modules/events/api-client/event-registrations"
import { toast } from "sonner"
import {
  Users,
  DollarSign,
  QrCode,
  Download,
  Clock,
  CheckCircle2,
  UserCheck,
} from "lucide-react"

interface EventRegistrationsContentProps {
  eventId?: string
}

export function EventRegistrationsContent({ eventId }: EventRegistrationsContentProps) {
  const { t } = useTranslation()
  const { hasPermission } = usePermissions()
  const canDelete = hasPermission(PERMISSIONS.EVENT_REGISTRATIONS.DELETE)

  // State for Filters
  const [filters, setFilters] = useState<EventRegistrationFilters>({
    event_id: eventId || undefined,
    search: "",
    status: undefined,
    payment_status: undefined,
    registrant_type: undefined,
    page: 1,
    per_page: 15,
  })

  // Selected registration for Payment Modal
  const [selectedRegistration, setSelectedRegistration] = useState<EventRegistration | null>(null)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  // Data Queries
  const { data: response, isLoading, refetch } = useEventRegistrations(filters)
  const { data: eventsResponse } = useEvents({ per_page: 100 })
  const { checkInRegistration, deleteRegistration } = useEventRegistrationMutations()

  const registrationsList = useMemo(() => {
    if (!response?.data) return []
    return response.data.map((item) => ({
      ...item.attributes,
      id: item.id,
    }))
  }, [response])

  const eventsList = useMemo(() => {
    if (!eventsResponse?.data) return []
    return eventsResponse.data.map((item) => ({
      id: item.id,
      title: item.attributes.title,
      max_capacity: item.attributes.max_capacity,
      registered_count: item.attributes.registered_count,
    }))
  }, [eventsResponse])

  const selectedEvent = useMemo(() => {
    if (!filters.event_id) return null
    return eventsList.find((e) => String(e.id) === String(filters.event_id))
  }, [eventsList, filters.event_id])

  // Calculated Top Counters
  const counters = useMemo(() => {
    const totalCount = response?.meta?.total ?? registrationsList.length
    const totalCollected = registrationsList.reduce((sum, r) => sum + Number(r.amount_paid ?? 0), 0)
    const pendingCount = registrationsList.filter((r) => (r.status as string).toLowerCase() === "pending").length
    const attendedCount = registrationsList.filter((r) => (r.status as string).toLowerCase() === "attended").length

    const maxCap = selectedEvent?.max_capacity ?? 0
    const consumed = selectedEvent?.registered_count ?? totalCount
    const capacityPercentage = maxCap > 0 ? Math.min(100, Math.round((consumed / maxCap) * 100)) : 0

    return {
      totalCount,
      totalCollected,
      pendingCount,
      attendedCount,
      maxCap,
      consumed,
      capacityPercentage,
    }
  }, [response, registrationsList, selectedEvent])

  const handleCheckIn = async (registration: EventRegistration) => {
    await checkInRegistration.mutateAsync(registration.registration_code)
  }

  const handleOpenPaymentModal = (registration: EventRegistration) => {
    setSelectedRegistration(registration)
    setPaymentModalOpen(true)
  }

  const handleDeleteRegistration = async (id: number | string) => {
    await deleteRegistration.mutateAsync(id as string)
  }

  const handleExport = async () => {
    try {
      setIsExporting(true)
      const blob = await eventRegistrationsApi.exportRegistrations(filters)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `inscripciones_eventos_${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success(t("events.messages.export_success"), { position: "top-right" })
    } catch {
      toast.error(t("events.messages.export_error"), { position: "top-right" })
    } finally {
      setIsExporting(false)
    }
  }

  // Native DataTable Filters Config
  const tableFilters = useMemo(
    () => [
      ...(!eventId
        ? [
            {
              key: "event_id",
              label: t("events.registrations.filter_event"),
              value: filters.event_id ? String(filters.event_id) : "all",
              onChange: (val: string) =>
                setFilters((prev) => ({ ...prev, event_id: val === "all" ? undefined : val, page: 1 })),
              options: [
                { label: t("events.registrations.all_events"), value: "all" },
                ...eventsList.map((e) => ({ label: e.title, value: String(e.id) })),
              ],
            },
          ]
        : []),
      {
        key: "status",
        label: t("events.registrations.filter_status"),
        value: filters.status || "all",
        onChange: (val: string) =>
          setFilters((prev) => ({ ...prev, status: val === "all" ? undefined : val, page: 1 })),
        options: [
          { label: t("events.registrations.all_statuses"), value: "all" },
          { label: t("events.registrations.status_confirmed"), value: "confirmed" },
          { label: t("events.registrations.status_pending"), value: "pending" },
          { label: t("events.registrations.status_waitlisted"), value: "waitlisted" },
          { label: t("events.registrations.status_attended"), value: "attended" },
          { label: t("events.registrations.status_cancelled"), value: "cancelled" },
        ],
      },
      {
        key: "payment_status",
        label: t("events.registrations.filter_payment"),
        value: filters.payment_status || "all",
        onChange: (val: string) =>
          setFilters((prev) => ({ ...prev, payment_status: val === "all" ? undefined : val, page: 1 })),
        options: [
          { label: t("events.registrations.all_payments"), value: "all" },
          { label: t("events.registrations.payment_paid"), value: "paid" },
          { label: t("events.registrations.payment_partial"), value: "partial" },
          { label: t("events.registrations.payment_pending"), value: "pending" },
          { label: t("events.registrations.payment_free"), value: "free" },
        ],
      },
      {
        key: "registrant_type",
        label: t("events.registrations.filter_registrant"),
        value: filters.registrant_type || "all",
        onChange: (val: string) =>
          setFilters((prev) => ({ ...prev, registrant_type: val === "all" ? undefined : val, page: 1 })),
        options: [
          { label: t("events.registrations.all_registrants"), value: "all" },
          { label: t("events.registrations.registrant_member"), value: "member" },
          { label: t("events.registrations.registrant_guest"), value: "guest" },
        ],
      },
    ],
    [eventId, eventsList, filters.event_id, filters.payment_status, filters.registrant_type, filters.status, t]
  )

  const columns = useMemo(() => getEventRegistrationsColumns(t), [t])

  return (
    <div className="space-y-6">
      {/* Contadores Superiores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("events.registrations.capacity_occupancy")}
            </CardTitle>
            <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {counters.consumed}
              {counters.maxCap > 0 && (
                <span className="text-muted-foreground text-sm font-normal">
                  {" "}
                  / {counters.maxCap} {t("events.registrations.capacity_spots")}
                </span>
              )}
            </div>
            {counters.maxCap > 0 ? (
              <div className="space-y-1.5 mt-2">
                <Progress value={counters.capacityPercentage} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  {counters.capacityPercentage}% {t("events.registrations.capacity_consumed")}
                </p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground mt-1">
                {t("events.registrations.no_capacity_limit")}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("events.registrations.pending_registrations")}
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {counters.pendingCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("events.registrations.pending_desc")}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("events.registrations.confirmed_attendance")}
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {counters.attendedCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("events.registrations.confirmed_desc")}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("events.registrations.total_collected")}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              ${counters.totalCollected.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("events.registrations.collected_desc")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de Inscritos con Toolbar Nativo de DataTable */}
      <DataTable
        columns={columns}
        data={registrationsList}
        loading={isLoading}
        enableSearch
        onSearchChange={(val) => setFilters((prev) => ({ ...prev, search: val, page: 1 }))}
        searchPlaceholder={t("events.registrations.search_placeholder")}
        filters={tableFilters}
        onRefresh={refetch}
        onDelete={canDelete ? handleDeleteRegistration : undefined}
        showConfirmOnDelete={true}
        deleteConfirmTitle={t("events.registrations.cancel_dialog_title")}
        deleteConfirmDescription={t("events.registrations.cancel_dialog_desc")}
        deleteConfirmButtonText={t("events.registrations.cancel_dialog_confirm")}
        actions={(reg: EventRegistration) => {
          const isAttended = (reg.status as string).toLowerCase() === "attended"
          const hasBalance = reg.balance_due > 0
          return (
            <div className="flex items-center gap-1.5 justify-end">
              {!isAttended && (
                <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.CHECKIN]}>
                  <Button
                    variant="outline"
                    size="xs"
                    className="h-8 gap-1 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/10"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleCheckIn(reg)
                    }}
                  >
                    <UserCheck className="h-3.5 w-3.5 text-indigo-600" />
                    <span>{t("events.registrations.actions.checkin")}</span>
                  </Button>
                </PermissionGuard>
              )}

              {hasBalance && (
                <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.EDIT]}>
                  <Button
                    variant="outline"
                    size="xs"
                    className="h-8 gap-1 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleOpenPaymentModal(reg)
                    }}
                  >
                    <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{t("events.registrations.actions.pay")}</span>
                  </Button>
                </PermissionGuard>
              )}
            </div>
          )
        }}
        toolbar={
          <div className="flex items-center gap-2">
            <PermissionGuard permissions={[PERMISSIONS.EVENT_REGISTRATIONS.CHECKIN]}>
              <Button asChild variant="outline" size="sm" className="gap-2 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/10">
                <Link href="/events/check-in">
                  <QrCode className="h-4 w-4" />
                  <span>{t("events.registrations.scanner_checkin")}</span>
                </Link>
              </Button>
            </PermissionGuard>

            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={handleExport}
              disabled={isExporting}
            >
              <Download className="h-4 w-4" />
              <span>{isExporting ? t("events.registrations.exporting") : t("events.registrations.export_button")}</span>
            </Button>

            <CreateRegistrationDialog defaultEventId={eventId} />
          </div>
        }
        pagination={{
          page: response?.meta?.current_page || 1,
          pageSize: response?.meta?.per_page || 15,
          total: response?.meta?.total || registrationsList.length,
          onPageChange: (page: number) => setFilters((prev) => ({ ...prev, page })),
          onPageSizeChange: (pageSize: number) => setFilters((prev) => ({ ...prev, per_page: pageSize, page: 1 })),
        }}
      />

      {/* Modal de Abono / Pago */}
      <RegistrationPaymentModal
        registration={selectedRegistration}
        open={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
      />
    </div>
  )
}
