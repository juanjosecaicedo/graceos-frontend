'use client'

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { newsSchema, type NewsFormData } from "@/modules/news/validations"
import { useNews } from "@/modules/news/hooks/useNewsQueries"
import { useNewsMutations } from "@/modules/news/hooks/useNewsMutations"
import { NewsResource } from "@/modules/news/types"
import { NewsFormDialog } from "./news-form-dialog"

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
} from "lucide-react"

const CATEGORY_LABELS: Record<string, string> = {
  announcement: "Anuncio",
  event: "Evento",
  internal: "Interno",
  campaign: "Campaña",
  testimony: "Testimonio",
}

const CATEGORY_COLORS: Record<string, string> = {
  announcement: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  event: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  internal: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400",
  campaign: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  testimony: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  draft: { label: "Borrador", className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  published: { label: "Publicada", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  archived: { label: "Archivada", className: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400" },
}

function StatCard({ icon: Icon, value, label, sub, iconClass }: {
  icon: React.ElementType
  value: number | string
  label: string
  sub?: string
  iconClass?: string
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{label}</p>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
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
  const attrs = item.attributes
  const categoryColor = CATEGORY_COLORS[attrs.category] ?? "bg-slate-100 text-slate-700"
  const statusBadge = STATUS_BADGE[attrs.status] ?? { label: attrs.status_label, className: "" }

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
                {CATEGORY_LABELS[attrs.category] ?? attrs.category}
              </span>
              <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge.className}`}>
                {statusBadge.label}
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
                Editar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {attrs.status === "draft" && (
                <DropdownMenuItem onClick={onPublish}>
                  <Globe className="h-4 w-4 mr-2" />
                  Publicar
                </DropdownMenuItem>
              )}
              {attrs.status === "published" && (
                <DropdownMenuItem onClick={onUnpublish}>
                  <EyeOff className="h-4 w-4 mr-2" />
                  Despublicar
                </DropdownMenuItem>
              )}
              {attrs.status !== "archived" && (
                <DropdownMenuItem onClick={onArchive}>
                  <Archive className="h-4 w-4 mr-2" />
                  Archivar
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      {attrs.file?.data?.attributes?.url && (
        <div className="relative h-40 w-full overflow-hidden">
          <Image
            src={attrs.file.data.attributes.url}
            alt={attrs.title}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}

      <CardContent className="pb-3">
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
          {attrs.content}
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
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [page, setPage] = useState(1)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedNews, setSelectedNews] = useState<NewsResource | null>(null)

  const filters = {
    page,
    perPage: 12,
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(filterCategory !== "all" && { category: filterCategory }),
    ...(filterStatus !== "all" && { status: filterStatus }),
  }

  const { data, isLoading, isFetching } = useNews(filters, {
    placeholderData: (prev) => prev,
  })

  const mutations = useNewsMutations()

  const form = useForm<NewsFormData>({
    resolver: zodResolver(newsSchema) as any,
    defaultValues: {
      title: "",
      content: "",
      category: "announcement" as const,
      status: "draft" as const,
      published_at: null,
      church_id: null,
      file_id: null,
      notification_recipients: { options: "all" as const },
    },
  })

  const handleSearchChange = (value: string) => {
    setSearch(value)
    clearTimeout((window as any).__newsSearchTimer)
      ; (window as any).__newsSearchTimer = setTimeout(() => {
        setDebouncedSearch(value)
        setPage(1)
      }, 350)
  }

  const handleFilterChange = (setter: (v: string) => void) => (value: string) => {
    setter(value)
    setPage(1)
  }

  const handleEdit = (item: NewsResource) => {
    setSelectedNews(item)
    form.reset({
      title: item.attributes.title,
      content: item.attributes.content,
      category: item.attributes.category as any,
      status: item.attributes.status === "archived" ? "draft" : item.attributes.status,
      published_at: item.attributes.published_at,
      church_id: item.attributes.church_id,
      file_id: item.attributes.file_id,
      notification_recipients: item.attributes.notification_recipients,
    })
    setIsDialogOpen(true)
  }

  const handleReset = () => {
    setSelectedNews(null)
    form.reset({
      title: "",
      content: "",
      category: "announcement" as const,
      status: "draft" as const,
      published_at: null,
      church_id: null,
      file_id: null,
      notification_recipients: { options: "all" as const },
    })
  }

  const handleSubmit = async (data: NewsFormData) => {
    if (selectedNews) {
      await mutations.update.mutateAsync({ id: selectedNews.id, ...data })
    } else {
      await mutations.create.mutateAsync(data)
    }
    setIsDialogOpen(false)
    handleReset()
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
            <h1 className="text-xl font-bold">Noticias</h1>
            <p className="text-sm text-muted-foreground">Gestiona comunicados y anuncios de la iglesia</p>
          </div>
        </div>
        <NewsFormDialog
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          form={form}
          onSubmit={handleSubmit}
          selectedNews={selectedNews}
          onReset={handleReset}
        />
      </div>

      {/* Stats */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <StatCard
          icon={FileText}
          value={meta?.total ?? 0}
          label="Total noticias"
          iconClass="bg-blue-100 dark:bg-blue-900/30"
        />
        <StatCard
          icon={CheckCircle2}
          value={totalPublished}
          label="Publicadas"
          iconClass="bg-emerald-100 dark:bg-emerald-900/30"
        />
        <StatCard
          icon={TrendingUp}
          value={totalDraft}
          label="Borradores"
          iconClass="bg-yellow-100 dark:bg-yellow-900/30"
        />
        <StatCard
          icon={Tag}
          value={Object.keys(CATEGORY_LABELS).length}
          label="Categorías"
          iconClass="bg-purple-100 dark:bg-purple-900/30"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por título o contenido..."
            className="pl-9"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
        <Select value={filterCategory} onValueChange={handleFilterChange(setFilterCategory)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            <SelectItem value="announcement">Anuncios</SelectItem>
            <SelectItem value="event">Eventos</SelectItem>
            <SelectItem value="internal">Interno</SelectItem>
            <SelectItem value="campaign">Campañas</SelectItem>
            <SelectItem value="testimony">Testimonios</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={handleFilterChange(setFilterStatus)}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            <SelectItem value="draft">Borradores</SelectItem>
            <SelectItem value="published">Publicadas</SelectItem>
            <SelectItem value="archived">Archivadas</SelectItem>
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
            <h3 className="font-semibold text-lg mb-1">No hay noticias</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              {search || filterCategory !== "all" || filterStatus !== "all"
                ? "No se encontraron noticias con los filtros aplicados."
                : "Crea la primera noticia para comenzar."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {news.map((item) => (
              <NewsCard
                key={item.id}
                item={item}
                onEdit={() => handleEdit(item)}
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
            Página {page} de {totalPages} · {meta?.total ?? 0} noticias
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => p - 1)}
              disabled={page <= 1 || isFetching}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= totalPages || isFetching}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
