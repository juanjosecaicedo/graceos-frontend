"use client"

import {useBreadcrumbs} from "@/context/BreadcrumbContext";
import {useEffect} from "react";

export default function ServicesPage() {
  const {setBreadcrumbs} = useBreadcrumbs()

  useEffect(() => {
    setBreadcrumbs([{
      label: "Servicios",
    }])
  }, []);
  return <></>
}