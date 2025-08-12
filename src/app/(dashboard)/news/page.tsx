"use client"

import {useCallback, useEffect, useRef, useState} from "react"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Badge} from "@/components/ui/badge"
import {Avatar, AvatarFallback} from "@/components/ui/avatar"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {Textarea} from "@/components/ui/textarea"
import {Plus, Search, Edit, Trash2, Globe, Lock, CalendarIcon} from "lucide-react"
import {useToast} from "@/hooks/use-toast"

// Importar validación con Zod
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {newsSchema, type NewsFormData} from "@/lib/validations"
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {cn, parseDate} from "@/lib/utils";
import {format} from "date-fns";
import {Calendar} from "@/components/ui/calendar";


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

export default function NewsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedNews, setSelectedNews] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const {toast} = useToast()
  const [loading, setLoading] = useState(false)
  const [news, setNews] = useState<News[]>([])

  //const [page, setPage] = useState(1)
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

  // Configurar react-hook-form con Zod
  const form = useForm<NewsFormData>({
    resolver: zodResolver(newsSchema),
    defaultValues: {
      title: "",
      content: "",
      category: "anuncio",
      date: new Date(),
      visibility: "publico",
    },
  })

  const fetchNews = async (pageToLoad: number = 1) => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        page: pageToLoad.toString(),
        perPage: "10",
        ...(filterCategory !== "all" && {category: filterCategory}),
        ...searchTerm && {search: searchTerm},
      })
      const response = await fetch(`/api/news?${params}`, {
        method: "GET",
      })
      if (!response.ok) {
        throw new Error("Error al obtener las noticias")
      }
      const json = await response.json() as ResponseJson
      if (json.error) {
        throw new Error(json.details)
      }
      //setNews(json.data)
      setNews((prev) => [...prev, ...json.data])
      setHasMore(json.data.length === 10)
      pageRef.current = pageToLoad
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Erros desconocido",
        variant: "destructive"
      })

    } finally {
      setLoading(false)
      setIsActiveFilters(false)
    }
  }

  const hasFetchedOnce = useRef(false)

  useEffect(() => {
    if (hasFetchedOnce.current) return
    hasFetchedOnce.current = true
    fetchNews(1)
  }, [])

  // Función para manejar el envío del formulario
  const handleSubmit = async (data: NewsFormData) => {
    try {
      if (!selectedNews) {
        const response = await fetch("/api/news", {
          method: "POST",
          body: JSON.stringify(data),
        })
        const json = await response.json()
        if (json.error) {
          throw new Error(json.details)
        }
      } else {
        const response = await fetch(`/api/news/${selectedNews.id}`, {
          method: "PUT",
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error("Error al actualizar la noticia")
        }
        const json = await response.json()
        if (json.error) {
          throw new Error(json.details)
        }
      }

      toast({
        title: selectedNews ? "Noticia actualizada" : "Noticia creada",
        description: selectedNews
          ? "La noticia ha sido actualizada exitosamente."
          : "La nueva noticia ha sido creada exitosamente.",
      })
      setIsDialogOpen(false)
      setSelectedNews(null)
      form.reset()
      setNews([])
      await fetchNews()
      await fetchStatistics()
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Erros desconocido",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (news: any) => {
    setSelectedNews(news)
    form.reset({
      title: news.title,
      content: news.content,
      category: news.category.toLowerCase(),
      visibility: news.visibility.toLowerCase(),
      date: parseDate(news.date),
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (newsId: number) => {
    if (confirm("¿Estás seguro de eliminar esta noticia?")) {
      try {
        setLoading(true)
        const response = await fetch(`/api/news/${newsId}`, {
          method: "DELETE",
        })
        if (!response.ok) {
          throw new Error("Error al eliminar la noticia")
        }
        await fetchNews()
        setNews([])
        await fetchStatistics()
      } catch (e) {

      } finally {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    if (!isActiveFilters) return

    const delayDebounce = setTimeout(() => {
      setNews([])
      fetchNews(1)
    }, 300)

    return () => clearTimeout(delayDebounce)
  }, [searchTerm, filterCategory]);

  const fetchStatistics = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/news/statistics", {
        method: "GET",
      })
      if (!response.ok) {
        throw new Error("Error al obtener las estadísticas")
      }

      const statistics = await response.json()
      if (statistics.error) {
        throw new Error(statistics.error)
      }

      setStatistics(statistics.data || [])

    } catch (e: any) {
      toast({
        title: "Error al obtener las estadísticas",
        description: e.message,
        variant: "destructive",
      })

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatistics()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Noticias</h1>
          <p className="text-muted-foreground">Gestión de noticias y anuncios de la iglesia</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setSelectedNews(null)
                form.reset()
              }}
            >
              <Plus className="mr-2 h-4 w-4"/>
              Nueva Noticia
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{selectedNews ? "Editar Noticia" : "Crear Nueva Noticia"}</DialogTitle>
              <DialogDescription>
                {selectedNews ? "Actualiza la información de la noticia." : "Crea una nueva noticia o anuncio."}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)}>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Título</Label>
                    <Input
                      id="title"
                      placeholder="Título de la noticia"
                      {...form.register("title")}
                      className={form.formState.errors.title ? "border-red-500" : ""}
                    />
                    {form.formState.errors.title && (
                      <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="content">Contenido</Label>
                    <Textarea
                      id="content"
                      placeholder="Contenido de la noticia..."
                      rows={5}
                      {...form.register("content")}
                      className={form.formState.errors.content ? "border-red-500" : ""}
                    />
                    {form.formState.errors.content && (
                      <p className="text-sm text-red-500">{form.formState.errors.content.message}</p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <FormField
                      control={form.control}
                      name="date"
                      render={({field}) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Fecha</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant={"outline"}
                                  className={cn(
                                    "w-[270px] pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value ? (
                                    format(field.value, "yyyy-MM-dd")
                                  ) : (
                                    <span>Fecha</span>
                                  )}
                                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50"/>
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) =>
                                  date > new Date() || date < new Date("1900-01-01")
                                }
                                captionLayout="dropdown"
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage/>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Categoría</Label>
                      <Select
                        value={form.watch("category")}
                        onValueChange={(value) => form.setValue("category", value as any)}
                      >
                        <SelectTrigger className={form.formState.errors.category ? "border-red-500" : ""}>
                          <SelectValue placeholder="Seleccionar categoría"/>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="anuncio">Anuncio</SelectItem>
                          <SelectItem value="evento">Evento</SelectItem>
                          <SelectItem value="interno">Interno</SelectItem>
                          <SelectItem value="campaña">Campaña</SelectItem>
                          <SelectItem value="testimonio">Testimonio</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.category && (
                        <p className="text-sm text-red-500">{form.formState.errors.category.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="visibility">Visibilidad</Label>
                      <Select
                        value={form.watch("visibility")}
                        onValueChange={(value) => form.setValue("visibility", value as any)}
                      >
                        <SelectTrigger className={form.formState.errors.visibility ? "border-red-500" : ""}>
                          <SelectValue placeholder="Seleccionar visibilidad"/>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="publico">Público</SelectItem>
                          <SelectItem value="privado">Privado (Solo miembros)</SelectItem>
                          <SelectItem value="solo_líderes">Solo Líderes</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.visibility && (
                        <p className="text-sm text-red-500">{form.formState.errors.visibility.message}</p>
                      )}
                    </div>
                  </div>

                </div>
                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Guardando..." : selectedNews ? "Actualizar Noticia" : "Crear Noticia"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Noticias</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.total}</div>
            <p className="text-xs text-muted-foreground">+{statistics?.thisMonth} este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Publicadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.published}</div>
            <p className="text-xs text-muted-foreground">{statistics?.percentagePublished}% del total</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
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
            <SelectValue placeholder="Filtrar por categoría"/>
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

      {/* Lista de noticias */}
      <div className="space-y-4">
        {loading && <p className="text-center text-muted-foreground">Cargando más noticias...</p>}


        {news.map((item, index) => {
          const isLast = index === news.length - 1
          return (
            <Card ref={isLast ? lastNewsRef : null} key={index}>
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
                        <Globe className="h-4 w-4 text-green-600"/>
                      ) : (
                        <Lock className="h-4 w-4 text-orange-600"/>
                      )}
                    </div>
                    <CardDescription className="mb-3">{item.content}</CardDescription>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Avatar className="h-6 w-6 mr-2">
                          <AvatarFallback style={{
                            backgroundColor: item.color
                          }}>
                            <span className="text-[9px]">
                            {item.author
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                              </span>
                          </AvatarFallback>
                        </Avatar>
                        {item.author}
                      </div>
                      <div className="flex items-center">
                        <CalendarIcon className="mr-1 h-3 w-3"/>
                        {item.date}
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(item)}>
                      <Edit className="h-4 w-4"/>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4"/>
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
