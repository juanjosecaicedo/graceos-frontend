import {
  FileArchive,
  FileSpreadsheet,
  FileText,
  Headphones,
  Image as ImageIcon,
  Presentation,
  Video,
  type LucideIcon,
} from "lucide-react"

export interface FileExtensionCategory {
  id: string
  label: string
  extensions: string[]
  icon: LucideIcon
}

export const FILE_EXTENSION_CATEGORIES: FileExtensionCategory[] = [
  { id: "image", label: "Imágenes", extensions: ["jpg", "jpeg", "png", "gif", "webp", "svg"], icon: ImageIcon },
  { id: "document", label: "Documentos", extensions: ["pdf", "doc", "docx", "txt", "rtf"], icon: FileText },
  { id: "spreadsheet", label: "Hojas de cálculo", extensions: ["xls", "xlsx", "csv"], icon: FileSpreadsheet },
  { id: "presentation", label: "Presentaciones", extensions: ["ppt", "pptx"], icon: Presentation },
  { id: "video", label: "Videos", extensions: ["mp4", "mov", "avi", "webm"], icon: Video },
  { id: "audio", label: "Audio", extensions: ["mp3", "wav", "ogg"], icon: Headphones },
  { id: "archive", label: "Comprimidos", extensions: ["zip", "rar", "7z"], icon: FileArchive },
]

const MIME_TO_EXTENSION: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-excel": "xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "text/csv": "csv",
  "text/plain": "txt",
  "application/zip": "zip",
  "application/x-rar-compressed": "rar",
}

/** Resolves an `accept` list (mime patterns, mime types, or extensions) into a flat, deduped extension list. Returns null when there's no restriction. */
export function resolveAcceptedExtensions(accept?: string[]): string[] | null {
  if (!accept || accept.length === 0) return null

  const result = new Set<string>()
  for (const raw of accept) {
    const token = raw.trim().toLowerCase()
    if (!token) continue

    if (token.startsWith(".")) {
      result.add(token.slice(1))
      continue
    }

    if (token.endsWith("/*")) {
      const categoryId = token.slice(0, -2)
      const category = FILE_EXTENSION_CATEGORIES.find((c) => c.id === categoryId)
      category?.extensions.forEach((ext) => result.add(ext))
      continue
    }

    if (token.includes("/")) {
      const mapped = MIME_TO_EXTENSION[token]
      if (mapped) result.add(mapped)
      continue
    }

    result.add(token)
  }

  return result.size > 0 ? Array.from(result) : null
}

/** Categories narrowed to only the extensions allowed by `accept`; returns all categories when accept is empty. */
export function getAvailableCategories(acceptedExtensions: string[] | null): FileExtensionCategory[] {
  if (!acceptedExtensions) return FILE_EXTENSION_CATEGORIES

  const accepted = new Set(acceptedExtensions)
  return FILE_EXTENSION_CATEGORIES
    .map((category) => ({
      ...category,
      extensions: category.extensions.filter((ext) => accepted.has(ext)),
    }))
    .filter((category) => category.extensions.length > 0)
}

function getCategoryIdForExtension(extension: string): string | undefined {
  const ext = extension.toLowerCase()
  return FILE_EXTENSION_CATEGORIES.find((category) => category.extensions.includes(ext))?.id
}

export function FileExtensionIcon({ extension, className }: { extension: string; className?: string }) {
  switch (getCategoryIdForExtension(extension)) {
    case "image":
      return <ImageIcon className={className} />
    case "document":
      return <FileText className={className} />
    case "spreadsheet":
      return <FileSpreadsheet className={className} />
    case "presentation":
      return <Presentation className={className} />
    case "video":
      return <Video className={className} />
    case "audio":
      return <Headphones className={className} />
    case "archive":
      return <FileArchive className={className} />
    default:
      return <FileText className={className} />
  }
}

export function isImageExtension(extension: string): boolean {
  return FILE_EXTENSION_CATEGORIES[0].extensions.includes(extension.toLowerCase())
}

export function formatFileSize(bytes: number): string {
  if (!bytes) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${Math.round((bytes / k ** i) * 100) / 100} ${sizes[i]}`
}
