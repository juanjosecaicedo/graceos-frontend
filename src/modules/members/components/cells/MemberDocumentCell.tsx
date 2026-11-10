import type { TFunction } from "@/context/i18n-context"
import { getDocumentTypeLabel } from "../../utils/memberColumnFormatters"

interface MemberDocumentCellProps {
  documentType?: string | null
  documentNumber?: string | null
  t: TFunction
}

export const MemberDocumentCell = ({
  documentType,
  documentNumber,
  t,
}: MemberDocumentCellProps) => {
  if (documentType && documentNumber) {
    return (
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-muted-foreground font-medium">
          {getDocumentTypeLabel(documentType, t)}
        </span>
        <span className="text-xs font-mono font-semibold text-foreground tracking-wide">
          {documentNumber}
        </span>
      </div>
    )
  }

  return (
    <span className="text-xs text-muted-foreground italic">
      {t("members.columns.no_document")}
    </span>
  )
}

