'use client'

import {CheckIcon, CopyIcon} from "lucide-react";
import {useCopyToClipboard} from "@/hooks/use-copy-to-clipboard";

interface CopyButtonProps {
  code: string
}

export default function CopyButton({code}: CopyButtonProps) {
  const {isCopied, copyToClipboard} = useCopyToClipboard()

  return (
    <button
      onClick={() => copyToClipboard(code)}
      className="copy-button"
      aria-label="Copiar código"
      title={isCopied ? '¡Copiado!' : 'Copiar código'}
    >
      {isCopied ? (
        <CheckIcon/>
      ) : (
        <CopyIcon/>
      )}
    </button>
  )
}