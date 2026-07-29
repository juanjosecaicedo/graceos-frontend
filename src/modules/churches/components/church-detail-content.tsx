"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Mail,
  MapPin,
  Calendar,
  Building2,
  Globe,
  Phone,
  Info,
  Hash,
  Landmark,
  Pencil,
  Settings as SettingsIcon,
} from "lucide-react"
import { useChurch } from "@/modules/churches/hooks/useChurchesQueries"
import { useChurchMetas } from "@/modules/churches/hooks/useChurchesQueries"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  churchId: string
}

const TYPE_LABELS: Record<string, string> = {
  church: "Iglesia",
  child_church: "Iglesia Hija",
  cell: "Célula",
  preaching_point: "Punto de predicación",
  mission_field: "Campo misionero",
}

const STATUS_LABELS: Record<string, string> = {
  active: "Activa",
  development: "En Desarrollo",
  inactive: "Inactiva",
  closed: "Cerrada",
}

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  development: "secondary",
  inactive: "destructive",
  closed: "outline",
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value?: string | null
}) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-muted-foreground shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium wrap-break-word">{value}</p>
      </div>
    </div>
  )
}

function MetaRow({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string }) {
  if (!value) return null
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <span className="text-sm font-medium">{value}</span>
    </div>
  )
}

export default function ChurchDetailContent({ churchId }: Props) {
  const { t } = useTranslation()
  const { data: churchData, isLoading } = useChurch(churchId)
  const { data: metasData, isLoading: metasLoading } = useChurchMetas(churchId)

  const church = churchData?.data
  const attrs = church?.attributes
  const metas = metasData?.metas

  return (
    <div className="space-y-4">
      <PermissionGuard permissions={[PERMISSIONS.CHURCHES.EDIT]}>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" asChild disabled={!church}>
            <Link href={`/churches/${churchId}/configuration`}>
              <SettingsIcon className="mr-2 h-4 w-4" />
              {t("churches.form.config_title")}
            </Link>
          </Button>
          <Button asChild disabled={!church}>
            <Link href={`/churches/${churchId}/edit`}>
              <Pencil className="mr-2 h-4 w-4" />
              {t("churches.form.edit")}
            </Link>
          </Button>
        </div>
      </PermissionGuard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: identity + location */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardContent className="pt-6">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-14 w-14 rounded-full mx-auto" />
                  <Skeleton className="h-5 w-3/4 mx-auto" />
                  <Skeleton className="h-4 w-1/2 mx-auto" />
                </div>
              ) : attrs ? (
                <div className="flex flex-col items-center text-center gap-3">
                  <div
                    className="h-14 w-14 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: attrs.color ?? "#94a3b8" }}
                  >
                    <Landmark className="h-7 w-7 text-white" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-lg leading-tight">{attrs.name}</p>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      <Badge variant="outline">{TYPE_LABELS[attrs.type] ?? attrs.type}</Badge>
                      <Badge variant={STATUS_VARIANTS[attrs.status] ?? "outline"}>
                        {STATUS_LABELS[attrs.status] ?? attrs.status}
                      </Badge>
                    </div>
                  </div>

                  <Separator />

                  <div className="w-full space-y-3 text-left">
                    <InfoRow
                      icon={<MapPin className="h-4 w-4" />}
                      label="Dirección"
                      value={[attrs.address, attrs.city, attrs.state].filter(Boolean).join(", ")}
                    />
                    <InfoRow
                      icon={<Mail className="h-4 w-4" />}
                      label="Correo electrónico"
                      value={attrs.email}
                    />
                    <InfoRow
                      icon={<Calendar className="h-4 w-4" />}
                      label="Fecha de fundación"
                      value={
                        attrs.foundation_date
                          ? new Date(attrs.foundation_date).toLocaleDateString("es", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                          : null
                      }
                    />
                    <InfoRow
                      icon={<Building2 className="h-4 w-4" />}
                      label="Distrito"
                      value={attrs.district?.data?.name}
                    />
                  </div>
                </div>
              ) : (
                <p className="text-center text-muted-foreground text-sm">Iglesia no encontrada</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column: details + metas */}
        <div className="lg:col-span-2 space-y-4">
          {/* General details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Info className="h-4 w-4" />
                Información general
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="grid grid-cols-2 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="space-y-1">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-5 w-32" />
                    </div>
                  ))}
                </div>
              ) : attrs ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  <InfoRow
                    icon={<Hash className="h-4 w-4" />}
                    label="ID"
                    value={church?.id?.toString()}
                  />
                  <InfoRow
                    icon={<Building2 className="h-4 w-4" />}
                    label="Tipo"
                    value={TYPE_LABELS[attrs.type] ?? attrs.type}
                  />
                  <InfoRow
                    icon={<MapPin className="h-4 w-4" />}
                    label="Ciudad"
                    value={attrs.city}
                  />
                  <InfoRow
                    icon={<MapPin className="h-4 w-4" />}
                    label="Estado / Provincia"
                    value={attrs.state}
                  />
                  <InfoRow
                    icon={<MapPin className="h-4 w-4" />}
                    label="Dirección"
                    value={attrs.address}
                  />
                  <InfoRow
                    icon={<Mail className="h-4 w-4" />}
                    label="Email"
                    value={attrs.email}
                  />
                  <InfoRow
                    icon={<Calendar className="h-4 w-4" />}
                    label="Fecha de fundación"
                    value={
                      attrs.foundation_date
                        ? new Date(attrs.foundation_date).toLocaleDateString("es", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                        : null
                    }
                  />
                  <InfoRow
                    icon={<Calendar className="h-4 w-4" />}
                    label="Creado"
                    value={new Date(attrs.created_at).toLocaleDateString("es", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  />
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Configuration metas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Globe className="h-4 w-4" />
                Configuración
              </CardTitle>
            </CardHeader>
            <CardContent>
              {metasLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex justify-between">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              ) : metas ? (
                <div className="divide-y">
                  <MetaRow
                    icon={<Globe className="h-4 w-4" />}
                    label="Sitio web"
                    value={metas.website_url}
                  />
                  <MetaRow
                    icon={<Phone className="h-4 w-4" />}
                    label="Teléfono"
                    value={metas.phone}
                  />
                  <MetaRow
                    icon={<Hash className="h-4 w-4" />}
                    label="Moneda"
                    value={metas.currency}
                  />
                  <MetaRow
                    icon={<Hash className="h-4 w-4" />}
                    label="Centro de costo"
                    value={metas.cost_center}
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Sin configuración registrada.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
