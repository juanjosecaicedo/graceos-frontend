"use client"

import {useEffect} from "react";
import {useBreadcrumbs} from "@/context/BreadcrumbContext";

export default function CommercialUsers() {
  const {setBreadcrumbs} = useBreadcrumbs()

  useEffect(() => {
    setBreadcrumbs([
      {label: "Usuario Comercial", href: "/finances/commercial-users"},
    ])
  }, [])

  return (
    <div></div>
  )
}