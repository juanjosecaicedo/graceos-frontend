// src/context/BreadcrumbContext.tsx
"use client"

import React, { createContext, useContext, useState } from "react"

type BreadcrumbItem = {
  label: string
  href?: string
}

type BreadcrumbContextType = {
  breadcrumbs: BreadcrumbItem[]
  setBreadcrumbs: (items: BreadcrumbItem[]) => void
}

const BreadcrumbContext = createContext<BreadcrumbContextType | undefined>(undefined)

export const BreadcrumbProvider = ({ children }: { children: React.ReactNode }) => {
  const [breadcrumbs, _setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { label: "Dashboard", href: "/dashboard" },
  ])

  const setBreadcrumbs = (items: BreadcrumbItem[]) => {
    _setBreadcrumbs([{ label: "Dashboard", href: "/dashboard" }, ...items])
  }

  return (
    <BreadcrumbContext.Provider value={{ breadcrumbs, setBreadcrumbs }}>
      {children}
    </BreadcrumbContext.Provider>
  )
}

export const useBreadcrumbs = () => {
  const context = useContext(BreadcrumbContext)
  if (!context) {
    throw new Error("useBreadcrumbs must be used within a BreadcrumbProvider")
  }
  return context
}
