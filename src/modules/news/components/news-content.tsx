'use client'

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useNews } from "@/modules/news/hooks/useNewsQueries"
import { useNewsMutations } from "@/modules/news/hooks/useNewsMutations"
import { NewsResource } from "@/modules/news/types"
import { useTranslation } from "@/context/i18n-context"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Image from "next/image"
import {
  Search,
  Newspaper,
  MoreVertical,
  Edit,
  Trash2,
  Globe,
  Archive,
  EyeOff,
  CalendarDays,
  Tag,
  FileText,
  TrendingUp,
  CheckCircle2,
  Plus,
} from "lucide-react"

const CATEGORY_COLORS: Record<string, string> = {
  announcement: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  event: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  internal: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400",
  campaign: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  testimony: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
}

const STATUS_CLASSES: Record<string, string> = {
  draft: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  published: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  archived: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
}

function StatCard({ icon: Icon, value, label, iconClass }: {
  icon: React.ElementType
  value: number | string
  label: string
  iconClass?: string
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{label}</p>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
          </div>
          <div className={`p-3 rounded-xl ${iconClass ?? "bg-primary/10"}`}>
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function NewsCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
          <Skeleton className="h-8 w-8 rounded-md" />
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-5/6" />
      </CardContent>
      <CardFooter>
        <Skeleton className="h-4 w-32" />
      </CardFooter>
    </Card>
  )
}

function NewsCard({
  item,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onArchive,
  isActing,
}: {
  item: NewsResource
  onEdit: () => void
  onDelete: () => void
  onPublish: () => void
  onUnpublish: () => void
  onArchive: () => void
  isActing: boolean
}) {
  const { t } = useTranslation()
  const attrs = item.attributes
  const categoryColor = CATEGORY_COLORS[attrs.category] ?? "bg-slate-100 text-slate-700"
  const statusClass = STATUS_CLASSES[attrs.status] ?? ""
  const contentPreview = stripHtml(attrs.content)

  return (
    <Card className="group overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base leading-snug line-clamp-2 mb-2">
              {attrs.title}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${categoryColor}`}>
                <Tag className="h-3 w-3" />
                {t(`news.categories.${attrs.category}`) ?? attrs.category}
              </span>
              <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${statusClass}`}>
                {t(`news.status.${attrs.status}`) ?? attrs.status_label}
              </span>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                disabled={isActing}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={onEdit}>
                <Edit className="h-4 w-4 mr-2" />
                {t("news.actions.edit")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {attrs.status === "draft" && (
                <DropdownMenuItem onClick={onPublish}>
                  <Globe className="h-4 w-4 mr-2" />
                  {t("news.actions.publish")}
                </DropdownMenuItem>
              )}
              {attrs.status === "published" && (
                <DropdownMenuItem onClick={onUnpublish}>
                  <EyeOff className="h-4 w-4 mr-2" />
                  {t("news.actions.unpublish")}
                </DropdownMenuItem>
              )}
              {attrs.status !== "archived" && (
                <DropdownMenuItem onClick={onArchive}>
                  <Archive className="h-4 w-4 mr-2" />
                  {t("news.actions.archive")}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                {t("news.actions.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      {attrs.file?.data?.attributes?.url && (
        <div className="relative h-40 w-full overflow-hidden">
          <Image src={attrs.file.data.attributes.url} alt={attrs.title} fill className="object-cover" unoptimized />
        </div>
      )}

      <CardContent className="pb-3">
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
          {contentPreview}
        </p>
      </CardContent>

      <CardFooter className="pt-0 border-t">
        <div className="flex items-center gap-4 text-xs text-muted-foreground pt-3 w-full">
          {attrs.published_at && (
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3 w-3" />
              {attrs.published_at}
            </span>
          )}
          <span className="flex items-center gap-1 ml-auto">
            <FileText className="h-3 w-3" />
            {attrs.created_at}
          </span>
        </div>
      </CardFooter>
    </Card>
  )
}

export default function NewsContent() {
  const router = useRouter()
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [page, setPage] = useState(1)
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const filters = {
    page,
    perPage: 12,
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(filterCategory !== "all" && { category: filterCategory }),
    ...(filterStatus !== "all" && { status: filterStatus }),
  }

  const { data, isLoading, isFetching } = useNews(filters, { placeholderData: (prev) => prev })
  const mutations = useNewsMutations()

  const handleSearchChange = (value: string) => {
    setSearch(value)
    clearTimeout(searchTimerRef.current)
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(value)
      setPage(1)
    }, 350)
  }

  const handleFilterChange = (setter: (v: string) => void) => (value: string) => {
    setter(value)
    setPage(1)
  }

  const news = data?.data ?? []
  const meta = data?.meta
  const totalPages = meta?.last_page ?? 1
  const totalPublished = news.filter((n) => n.attributes.status === "published").length
  const totalDraft = news.filter((n) => n.attributes.status === "draft").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Newspaper className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{t("news.page.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("news.page.description")}</p>
          </div>
        </div>
        <Button asChild>
          <Link href="/news/crear">
            <Plus className="mr-2 h-4 w-4" />
            {t("news.form.btn_new")}
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <StatCard icon={FileText} value={meta?.total ?? 0} label={t("news.stats.total")} iconClass="bg-blue-100 dark:bg-blue-900/30" />
        <StatCard icon={CheckCircle2} value={totalPublished} label={t("news.stats.published")} iconClass="bg-emerald-100 dark:bg-emerald-900/30" />
        <StatCard icon={TrendingUp} value={totalDraft} label={t("news.stats.draft")} iconClass="bg-yellow-100 dark:bg-yellow-900/30" />
        <StatCard icon={Tag} value={5} label={t("news.stats.categories")} iconClass="bg-purple-100 dark:bg-purple-900/30" />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("news.filters.search_placeholder")}
            className="pl-9"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
        <Select value={filterCategory} onValueChange={handleFilterChange(setFilterCategory)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder={t("news.filters.category_placeholder")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("news.filters.all_categories")}</SelectItem>
            <SelectItem value="announcement">{t("news.categories.announcement")}</SelectItem>
            <SelectItem value="event">{t("news.categories.event")}</SelectItem>
            <SelectItem value="internal">{t("news.categories.internal")}</SelectItem>
            <SelectItem value="campaign">{t("news.categories.campaign")}</SelectItem>
            <SelectItem value="testimony">{t("news.categories.testimony")}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={handleFilterChange(setFilterStatus)}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue placeholder={t("news.filters.status_placeholder")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("news.filters.all_statuses")}</SelectItem>
            <SelectItem value="draft">{t("news.status.draft")}</SelectItem>
            <SelectItem value="published">{t("news.status.published")}</SelectItem>
            <SelectItem value="archived">{t("news.status.archived")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Grid */}
      <div className={`transition-opacity ${isFetching && !isLoading ? "opacity-70" : "opacity-100"}`}>
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <NewsCardSkeleton key={i} />)}
          </div>
        ) : news.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="p-4 bg-muted rounded-full mb-4">
              <Newspaper className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">{t("news.empty.title")}</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              {search || filterCategory !== "all" || filterStatus !== "all"
                ? t("news.empty.filtered")
                : t("news.empty.blank")}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {news.map((item) => (
              <NewsCard
                key={item.id}
                item={item}
                onEdit={() => router.push(`/news/${item.id}/editar`)}
                onDelete={() => mutations.destroy.mutate(item.id)}
                onPublish={() => mutations.publish.mutate(item.id)}
                onUnpublish={() => mutations.unpublish.mutate(item.id)}
                onArchive={() => mutations.archive.mutate(item.id)}
                isActing={mutations.isLoading}
              />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-muted-foreground">
            {t("news.pagination.info", { page, total: totalPages, count: meta?.total ?? 0 })}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage((p) => p - 1)} disabled={page <= 1 || isFetching}>
              {t("common.previous")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages || isFetching}>
              {t("common.next")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
