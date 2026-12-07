"use client"

import { Fragment, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { Church, Loader2 } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { useTranslation } from "@/context/i18n-context"
import { useChurchScope } from "../context"
import { isUnscopedPage } from "../lib/navigation"
import { ChurchNotice } from "./church-notice"

/**
 * Monta el contenido solo cuando la sede está resuelta y lo remonta al cambiarla,
 * para que no sobrevivan formularios ni selecciones de la sede anterior.
 */
export function ChurchScopeGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { churchId, isReady, isEmpty } = useChurchScope()
  const pathname = usePathname()

  if (isUnscopedPage(pathname)) return children

  if (!isReady) return <Loader2 className="mx-auto mt-16 size-6 animate-spin text-muted-foreground" />

  if (isEmpty && user && !user.is_system) {
    return (
      <ChurchNotice
        icon={Church}
        title={t("dashboard.scope.no_churches_title")}
        description={t("dashboard.scope.no_churches_description")}
      />
    )
  }

  return <Fragment key={churchId ?? "all"}>{children}</Fragment>
}
