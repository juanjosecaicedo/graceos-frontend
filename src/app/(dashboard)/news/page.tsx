"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Plus, Search, Calendar, Eye, Edit, Trash2, Globe, Lock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Importar validación con Zod
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { newsSchema, type NewsFormData } from "@/lib/validations"

const newsData = [
  {
    id: 1,
    title: "Nuevo Horario de Cultos Dominicales",
    content:
      "A partir del próximo domingo, los cultos serán a las 9:00 AM y 11:00 AM para mejor distribución de asistentes.",
    author: "Pastor Juan",
    date: "2024-01-15",
    category: "Anuncio",
    status: "Publicado",
    visibility: "Público",
    views: 245,
  },
  {
    id: 2,
    title: "Retiro Juvenil 2024",
    content: "Se acerca nuestro retiro juvenil anual. Inscripciones abiertas hasta el 20 de enero. Cupos limitados.",
    author: "Líder Carlos",
    date: "2024-01-12",
    category: "Evento",
    status: "Publicado",
    visibility: "Público",
    views: 189,
  },
  {
    id: 3,
    title: "Reunión de Líderes - Enero",
    content: "Recordatorio para todos los líderes: reunión mensual este miércoles 24 de enero a las 7:00 PM.",
    author: "Secretaria María",
    date: "2024-01-10",
    category: "Interno",
    status: "Publicado",
    visibility: "Privado",
    views: 45,
  },
  {
    id: 4,
    title: "Campaña de Construcción",
    content: "Iniciamos la campaña para la construcción del nuevo salón de usos múltiples. Meta: $50,000.",
    author: "Pastor Juan",
    date: "2024-01-08",
    category: "Campaña",
    status: "Borrador",
    visibility: "Público",
    views: 0,
  },
]

export default function NewsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedNews, setSelectedNews] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const { toast } = useToast()

  // Configurar react-hook-form con Zod
  const form = useForm<NewsFormData>({
    resolver: zodResolver(newsSchema),
    defaultValues: {
      title: "",
      content: "",
      category: "anuncio",
      visibility: "público",
    },
  })

  // Función para manejar el envío del formulario
  const handleSubmit = (data: NewsFormData) => {
    console.log("News data:", data)
    toast({
      title: selectedNews ? "Noticia actualizada" : "Noticia creada",
      description: selectedNews
        ? "La noticia ha sido actualizada exitosamente."
        : "La nueva noticia ha sido creada exitosamente.",
    })
    setIsDialogOpen(false)
    setSelectedNews(null)
    form.reset()
  }

  const handleEdit = (news: any) => {
    setSelectedNews(news)
    // Llenar el formulario con los datos de la noticia
    form.reset({
      title: news.title,
      content: news.content,
      category: news.category.toLowerCase(),
      visibility: news.visibility.toLowerCase(),
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (newsId: number) => {
    toast({
      title: "Noticia eliminada",
      description: "La noticia ha sido eliminada exitosamente.",
      variant: "destructive",
    })
  }

  const filteredNews = newsData.filter((news) => {
    const matchesSearch =
      news.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      news.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || news.category.toLowerCase() === filterCategory
    return matchesSearch && matchesCategory
  })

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
              <Plus className="mr-2 h-4 w-4" />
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
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Categoría</Label>
                    <Select
                      value={form.watch("category")}
                      onValueChange={(value) => form.setValue("category", value as any)}
                    >
                      <SelectTrigger className={form.formState.errors.category ? "border-red-500" : ""}>
                        <SelectValue placeholder="Seleccionar categoría" />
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
                        <SelectValue placeholder="Seleccionar visibilidad" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="público">Público</SelectItem>
                        <SelectItem value="privado">Privado (Solo miembros)</SelectItem>
                        <SelectItem value="líderes">Solo Líderes</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.visibility && (
                      <p className="text-sm text-red-500">{form.formState.errors.visibility.message}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="publish" defaultChecked={selectedNews?.status === "Publicado"} />
                  <Label htmlFor="publish">Publicar inmediatamente</Label>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Guardando..." : selectedNews ? "Actualizar Noticia" : "Crear Noticia"}
                </Button>
              </DialogFooter>
            </form>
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
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">+4 este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Publicadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18</div>
            <p className="text-xs text-muted-foreground">75% del total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vistas Totales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio Vistas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">68</div>
            <p className="text-xs text-muted-foreground">Por noticia</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar noticias..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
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

      {/* Lista de noticias */}
      <div className="space-y-4">
        {filteredNews.map((news) => (
          <Card key={news.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CardTitle className="text-lg">{news.title}</CardTitle>
                    <Badge
                      variant={
                        news.category === "Anuncio"
                          ? "default"
                          : news.category === "Evento"
                            ? "secondary"
                            : news.category === "Interno"
                              ? "outline"
                              : "destructive"
                      }
                    >
                      {news.category}
                    </Badge>
                    <Badge variant={news.status === "Publicado" ? "default" : "secondary"}>{news.status}</Badge>
                    {news.visibility === "Público" ? (
                      <Globe className="h-4 w-4 text-green-600" />
                    ) : (
                      <Lock className="h-4 w-4 text-orange-600" />
                    )}
                  </div>
                  <CardDescription className="mb-3">{news.content}</CardDescription>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <Avatar className="h-6 w-6 mr-2">
                        <AvatarImage src="/placeholder.svg" alt={news.author} />
                        <AvatarFallback>
                          {news.author
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      {news.author}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="mr-1 h-3 w-3" />
                      {news.date}
                    </div>
                    <div className="flex items-center">
                      <Eye className="mr-1 h-3 w-3" />
                      {news.views} vistas
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(news)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(news.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  )
}
