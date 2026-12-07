"use client"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {useBreadcrumbs} from "@/context/BreadcrumbContext"
import {Fragment} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useTranslation} from "@/context/i18n-context";

export const RenderBreadcrumb = () => {
  const {breadcrumbs: stored} = useBreadcrumbs()
  const {t} = useTranslation()
  const pathname = usePathname()
  // En el inicio no hay migas: así no se heredan las de la página anterior.
  const breadcrumbs = pathname.endsWith("/dashboard") ? [{label: t("dashboard.title")}] : stored

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbs.map((item, index) => (
          <Fragment key={index}>
            <BreadcrumbItem className={index < breadcrumbs.length - 1 ? "hidden md:block" : undefined}>
              {"href" in item && item.href ? (
                <BreadcrumbLink asChild>
                  <Link href={item.href}>{item.label}</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{item.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
            {index < breadcrumbs.length - 1 && (
              <BreadcrumbSeparator className="hidden md:block"/>
            )}
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
