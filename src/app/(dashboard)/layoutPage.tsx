'use client'

import { PermissionGuard } from "@/components/auth/permission-guard";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useEffect } from "react";

export function LayoutPage(
  { children, toolbar, permission_view, title = '', description = '', breadcrumbs = [] }: {
    children: React.ReactNode,
    toolbar?: React.ReactNode,
    permission_view: string
    title?: string
    description?: string,
    breadcrumbs: {
      label: string,
      href?: string,
    }[]
  }
) {
  const { setBreadcrumbs } = useBreadcrumbs()

  useEffect(() => {
    setBreadcrumbs(breadcrumbs)
  }, [breadcrumbs])

  return (
    <PermissionGuard permissions={[permission_view]}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
          </div>
          {toolbar}
        </div>
        {children}
      </div>
    </PermissionGuard>
  )
}