"use client"

import React, {useEffect} from "react";
import {useBreadcrumbs} from "@/context/BreadcrumbContext";

export default function Page() {
  const {setBreadcrumbs} = useBreadcrumbs()

  useEffect(() => {
    setBreadcrumbs([{
      label: "Escuelas y formación",
    }])
  }, []);
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Escuelas y formación</h1>
          <p className="text-muted-foreground">Gestiona cursos y asigna participantes.</p>
        </div>
      </div>
    </div>
  )
}
