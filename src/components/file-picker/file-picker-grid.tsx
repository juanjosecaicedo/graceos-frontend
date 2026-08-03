"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Check, FileIcon, Loader2, SearchIcon, SearchX } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"
import { cn } from "@/lib/utils"
import { useInfiniteFiles } from "./use-infinite-files"
import {
  FileExtensionIcon,
  formatFileSize,
  getAvailableCategories,
  isImageExtension,
} from "./extension-groups"
import type { PickedFile } from "./types"

interface FilePickerGridProps {
  acceptedExtensions: string[] | null
  folderId?: string
  selectedId: number | null
  onSelectedChange: (file: PickedFile) => void
  onConfirm: (file: PickedFile) => void
  /** Bumped by the uploader after a successful upload to force a refetch. */
  refreshToken: number
}

function FileTile({
  file,
  selected,
  onClick,
  onDoubleClick,
}: {
  file: PickedFile
  selected: boolean
  onClick: () => void
  onDoubleClick: () => void
}) {
  const isImage = isImageExtension(file.file_extension)

  return (
    <button
      type="button"
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-lg border bg-card text-left transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        selected ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary/50"
      )}
    >
      <div className="flex aspect-square w-full items-center justify-center overflow-hidden bg-muted">
        {isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={file.url}
            alt={file.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform group-hover:scale-[1.03]"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none"
            }}
          />
        ) : (
          <FileExtensionIcon extension={file.file_extension} className="size-8 text-muted-foreground" />
        )}
      </div>

      <div className="flex flex-col gap-0.5 p-2">
        <p className="truncate text-xs font-medium" title={file.name}>
          {file.name}
        </p>
        <p className="text-[11px] text-muted-foreground">{formatFileSize(file.size)}</p>
      </div>

      {selected && (
        <div className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
          <Check className="size-3.5" />
        </div>
      )}
    </button>
  )
}

function FileTileSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex flex-col gap-1.5 p-2">
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-2.5 w-1/3" />
      </div>
    </div>
  )
}

export function FilePickerGrid({
  acceptedExtensions,
  folderId,
  selectedId,
  onSelectedChange,
  onConfirm,
  refreshToken,
}: FilePickerGridProps) {
  const { t } = useTranslation()
  const categories = useMemo(() => getAvailableCategories(acceptedExtensions), [acceptedExtensions])
  const [search, setSearch] = useState("")
  const [activeCategories, setActiveCategories] = useState<string[]>([])

  const activeExtensions = useMemo(() => {
    if (activeCategories.length === 0) return acceptedExtensions
    const extensions = categories
      .filter((c) => activeCategories.includes(c.id))
      .flatMap((c) => c.extensions)
    return extensions.length > 0 ? extensions : acceptedExtensions
  }, [activeCategories, categories, acceptedExtensions])

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    isError,
  } = useInfiniteFiles({ search: search || undefined, extensions: activeExtensions, folderId })

  useEffect(() => {
    if (refreshToken > 0) refetch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshToken])

  const files: PickedFile[] = useMemo(() => {
    const pages = data?.pages ?? []
    return pages.flatMap((page) =>
      page.data.map((resource) => ({
        id: Number(resource.id),
        name: resource.attributes.name,
        original_name: resource.attributes.original_name,
        file_type: resource.attributes.file_type,
        file_extension: resource.attributes.file_extension,
        size: resource.attributes.size,
        url: resource.attributes.url,
      }))
    )
  }, [data])

  const sentinelRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const node = sentinelRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      { rootMargin: "200px" }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, files.length])

  const toggleCategory = (id: string) => {
    setActiveCategories((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]))
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-hidden">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("file_picker.library.search_placeholder")}
            className="pl-8"
          />
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {categories.map((category) => {
              const active = activeCategories.includes(category.id)
              return (
                <Badge
                  key={category.id}
                  variant={active ? "default" : "outline"}
                  className="cursor-pointer select-none px-2.5 py-1"
                  onClick={() => toggleCategory(category.id)}
                >
                  <category.icon className="size-3" />
                  {category.label}
                </Badge>
              )
            })}
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border bg-muted/20 p-3">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <FileTileSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 py-12 text-center text-sm text-muted-foreground">
            <SearchX className="size-8" />
            <p>{t("file_picker.library.error")}</p>
          </div>
        ) : files.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 py-12 text-center text-sm text-muted-foreground">
            <FileIcon className="size-8" />
            <p>{t("file_picker.library.empty")}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {files.map((file) => (
                <FileTile
                  key={file.id}
                  file={file}
                  selected={file.id === selectedId}
                  onClick={() => onSelectedChange(file)}
                  onDoubleClick={() => onConfirm(file)}
                />
              ))}
            </div>
            <div ref={sentinelRef} className="flex h-10 items-center justify-center">
              {isFetchingNextPage && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
