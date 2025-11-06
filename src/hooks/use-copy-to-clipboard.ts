"use client"

import * as React from "react"

export function useCopyToClipboard(
  {
    timeout = 2000,
    onCopy,
  }: {
    timeout?: number
    onCopy?: () => void
  } = {}) {
  const [isCopied, setIsCopied] = React.useState(false)
  const [valueCopied, setValueCopied] = React.useState<string | null>(null)

  const copyToClipboard = (value: string) => {
    if (typeof window === "undefined" || !navigator?.clipboard?.writeText) {
      return
    }

    if (!value) return

    navigator.clipboard.writeText(value).then(() => {
      setIsCopied(true)

      if (onCopy) {
        onCopy()
      }
      setValueCopied(value)

      setTimeout(() => {
        setIsCopied(false)
        setValueCopied(null)
      }, timeout)
    }, console.error)
  }
  return {isCopied, copyToClipboard, valueCopied}
}