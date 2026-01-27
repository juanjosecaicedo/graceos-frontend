'use client'

import { useCallback, useEffect, useRef, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Edit, Trash2, Globe, Lock, CalendarIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { newsSchema, type NewsFormData } from "@/modules/news/validations"
import { parseDate } from "@/lib/utils";
import Image from "next/image"
import { NewsFormDialog } from "./news-form-dialog"

interface News {
  id: number
  title: string
  content: string
  date: string
  category: string
  visibility: string
  createdBy: number
  createdAt: string
  updatedAt: string
  author: string
  color: string
  fileId?: number
  file?: {
    url: string
    name: string
  }
  churchId: number
  notificationRecipients?: any
}

interface ResponseJson {
  data: News[]
  error?: boolean
  details?: string
  page: number
  perPage: number
  total: number
}

interface Statistics {
  percentagePublished: number
  published: number
  thisMonth: number
  total: number
}

export default function NewsContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedNews, setSelectedNews] = useState<News | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [news, setNews] = useState<News[]>([])
  const [hasMore, setHasMore] = useState(true)
  const pageRef = useRef(1)
  const [isActiveFilters, setIsActiveFilters] = useState(false)
  const [statistics, setStatistics] = useState<Statistics | null>(null)

  const observer = useRef<IntersectionObserver | null>(null)
  const lastNewsRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loading) return
      if (observer.current) observer.current.disconnect()

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          const nextPage = pageRef.current + 1
          fetchNews(nextPage)
        }
      })

      if (node) observer.current.observe(node)
    },
    [hasMore, loading]
  )

  const form = useForm<NewsFormData>({
    resolver: zodResolver(newsSchema),
    defaultValues: {
      title: "",
      content: "",
      category: "anuncio",
      date: new Date(),
      visibility: "publico",
      churchId: 0,
      notificationRecipients: {
        option: "all"
      }
    },
  })

  const fetchNews = async (pageToLoad: number = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: pageToLoad.toString(),
        perPage: "10",
        ...(filterCategory !== "all" && { category: filterCategory }),
        ...(searchTerm && { search: searchTerm }),
      })
      const response = await fetch(`/api/news?${params}`)
      if (!response.ok) throw new Error("Error al obtener las noticias")
      const json = await response.json() as ResponseJson
      if (json.error) throw new Error(json.details)
      
      if (pageToLoad === 1) {
        setNews(json.data)
      } else {
        setNews((prev) => [...prev, ...json.data])
      }
      setHasMore(json.data.length === 10)
      pageRef.current = pageToLoad
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error desconocido",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
      setIsActiveFilters(false)
    }
  }

  const fetchStatistics = async () => {
    try {
      const response = await fetch("/api/news/statistics")
      if (!response.ok) throw new Error("Error al obtener las estadísticas")
      const json = await response.json()
      if (json.error) throw new Error(json.error)
      setStatistics(json.data)
    } catch (e: any) {
      console.error("Error statistics:", e)
    }
  }

  useEffect(() => {
    fetchNews(1)
    fetchStatistics()
  }, [])

  useEffect(() => {
    if (!isActiveFilters) return
    const delayDebounce = setTimeout(() => {
      fetchNews(1)
    }, 300)
    return () => clearTimeout(delayDebounce)
  }, [searchTerm, filterCategory]);

  const handleSubmit = async (data: NewsFormData) => {
    try {
      const url = selectedNews ? `/api/news/${selectedNews.id}` : "/api/news"
      const method = selectedNews ? "PUT" : "POST"
      
      const response = await fetch(url, {
        method,
        body: JSON.stringify(data),
      })
      
      const json = await response.json()
      if (json.error) throw new Error(json.details || "Error en la operación")

      toast({
        title: selectedNews ? "Noticia actualizada" : "Noticia creada",
        description: selectedNews
          ? "La noticia ha sido actualizada exitosamente."
          : "La nueva noticia ha sido creada exitosamente.",
      })
      
      setIsDialogOpen(false)
      setSelectedNews(null)
      form.reset()
      fetchNews(1)
      fetchStatistics()
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error desconocido",
        variant: "destructive"
      })
    }
  }

  const handleEdit = (item: News) => {
    setSelectedNews(item)
    form.reset({
      title: item.title,
      content: item.content,
      category: item.category as any,
      visibility: item.visibility as any,
      date: parseDate(item.date),
      churchId: item.churchId,
      fileId: item.fileId,
      notificationRecipients: item.notificationRecipients || { option: 'all' }
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (newsId: number) => {
    if (!confirm("¿Estás seguro de eliminar esta noticia?")) return
    try {
      setLoading(true)
      const response = await fetch(`/api/news/${newsId}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Error al eliminar la noticia")
      fetchNews(1)
      fetchStatistics()
    } catch (e) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la noticia.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Noticias</h1>
          <p className="text-muted-foreground">Gestión de noticias y anuncios de la iglesia</p>
        </div>
        <NewsFormDialog 
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          form={form}
          onSubmit={handleSubmit}
          selectedNews={selectedNews}
          onReset={() => {
            setSelectedNews(null)
            form.reset({
              title: "",
              content: "",
              category: "anuncio",
              date: new Date(),
              visibility: "publico",
              churchId: 0,
              notificationRecipients: { option: "all" }
            })
          }}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Noticias</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.total || 0}</div>
            <p className="text-xs text-muted-foreground">+{statistics?.thisMonth || 0} este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Publicadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.published || 0}</div>
            <p className="text-xs text-muted-foreground">{statistics?.percentagePublished || 0}% del total</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar noticias..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setIsActiveFilters(true)
            }}
          />
        </div>
        <Select value={filterCategory} onValueChange={(value) => {
          setFilterCategory(value)
          setIsActiveFilters(true);
        }}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filtrar por categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            <SelectItem value="anuncio">Anuncios</SelectItem>
            <SelectItem value="evento">Eventos</SelectItem>
            <SelectItem value="interno">Interno</SelectItem>
            <SelectItem value="campaña">Campañas</SelectItem>
            <SelectItem value="testimonio">Testimonios</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {loading && news.length === 0 && <p className="text-center text-muted-foreground">Cargando noticias...</p>}
        {news.length === 0 && !loading && <p className="text-center text-muted-foreground">No se encontraron noticias.</p>}
        {news.map((item, index) => {
          const isLast = index === news.length - 1
          return (
            <Card ref={isLast ? lastNewsRef : null} key={item.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-lg">{item.title}</CardTitle>
                      <Badge
                        variant={
                          item.category === "anuncio"
                            ? "default"
                            : item.category === "evento"
                              ? "secondary"
                              : item.category === "interno"
                                ? "outline"
                                : "destructive"
                        }
                      >
                        {item.category}
                      </Badge>
                      {item.visibility === "publico" ? (
                        <Globe className="h-4 w-4 text-green-600" />
                      ) : (
                        <Lock className="h-4 w-4 text-orange-600" />
                      )}
                    </div>
                    {item.file?.url && (
                      <div className="mt-3 relative w-full h-48 rounded-md overflow-hidden">
                        <Image
                          src={item.file.url}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <CardDescription className="mb-3 mt-3">{item.content}</CardDescription>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Avatar className="h-6 w-6 mr-2">
                          <AvatarFallback style={{ backgroundColor: item.color }}>
                            <span className="text-[9px]">
                              {item.author?.split(" ").map((n) => n[0]).join("")}
                            </span>
                          </AvatarFallback>
                        </Avatar>
                        {item.author}
                      </div>
                      <div className="flex items-center">
                        <CalendarIcon className="mr-1 h-3 w-3" />
                        {item.date}
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(item)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          )
        })}
        {loading && news.length > 0 && <p className="text-center text-muted-foreground">Cargando más noticias...</p>}
      </div>
    </div>
  )
}
