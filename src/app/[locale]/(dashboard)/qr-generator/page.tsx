"use client"

import { LayoutPage } from "../layoutPage"
import QrGeneratorContent from "@/modules/qr-codes/components/qr-generator-content"

export default function QrGeneratorPage() {
  return (
    <LayoutPage
      title="Generador de Códigos QR"
      description="Crea y guarda códigos QR personalizados"
      permission_view="view_qr_codes"
      breadcrumbs={[{ label: "Generador QR", href: "/qr-generator" }]}
    >
      <QrGeneratorContent />
    </LayoutPage>
  )
}
