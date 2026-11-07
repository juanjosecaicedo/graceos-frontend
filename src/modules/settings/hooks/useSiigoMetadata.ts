"use client"

import { useState } from "react"
import { EMPTY_SIIGO_METADATA, SiigoMetadata } from "../types"

export function useSiigoMetadata() {
  const [metadata, setMetadata] = useState<SiigoMetadata>(EMPTY_SIIGO_METADATA)
  const [loading, setLoading] = useState(false)

  const loadMetadata = async (docType: string) => {
    try {
      setLoading(true)
      const metaRes = await fetch("/api/siigo/metadata?type=")
      const meta = metaRes.ok ? await metaRes.json() : {}

      let payments = []
      if (docType) {
        try {
          const payRes = await fetch(
            `/api/siigo/metadata?type=payment-types&document_type=${docType}`
          )
          if (payRes.ok) payments = await payRes.json()
        } catch (e) {
          console.error("Error fetching initial payment types:", e)
        }
      }

      setMetadata({
        documentTypes: meta.documentTypes ?? [],
        users: meta.users ?? [],
        taxes: meta.taxes ?? [],
        paymentTypes: payments ?? [],
        items: meta.items ?? [],
        costCenters: meta.costCenters ?? [],
      })
    } catch (error) {
      console.error("Error loading Siigo metadata:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadPaymentTypes = async (docTypeOrId: string | number) => {
    try {
      const docType = typeof docTypeOrId === "string" ? docTypeOrId : "FV"
      const res = await fetch(
        `/api/siigo/metadata?type=payment-types&document_type=${docType}`
      )
      const payments = res.ok ? await res.json() : []
      setMetadata((prev) => ({ ...prev, paymentTypes: payments }))
    } catch (error) {
      console.error("Error loading Siigo payment types:", error)
    }
  }

  return { metadata, loading, loadMetadata, loadPaymentTypes }
}
