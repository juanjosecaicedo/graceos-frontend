"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { BookOpen, FileText, Music, Video, ImageIcon, Download, Search, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { resourceSchema, type ResourceFormData } from "@/lib/validations"

interface Resource {
  id: string
  title: string
  description: string
  type: "document" | "video" | "audio" | "image"
  category: string
  author: string
  uploadDate: string
  downloads: number
  size: string
  tags: string[]
}

const mockResources: Resource[] = [
  {
    id: "1",
    title: "Manual de Liderazgo Cristiano",
    description: "Guía completa para el desarrollo de líderes en la iglesia",
    type: "document",
    category: "Liderazgo",
    author: "Pastor Juan Pérez",
    uploadDate: "2024-01-15",
    downloads: 245,
    size: "2.5 MB",
    tags: ["liderazgo", "formación", "manual"],
  },
  {
    id: "2",
    title: "Himnario Digital Completo",
    description: "Colección de himnos tradicionales y contemporáneos",
    type: "audio",
    category: "Música",
    author: "Ministerio de Alabanza",
    uploadDate: "2024-01-10",
    downloads: 189,
    size: "150 MB",
    tags: ["himnos", "alabanza", "música"],
  },
  {
    id: "3",
    title: "Conferencia: El Poder de la Oración",
    description: "Enseñanza sobre la importancia de la vida de oración",
    type: "video",
    category: "Enseñanza",
    author: "Dr. María González",
    uploadDate: "2024-01-08",
    downloads: 156,
    size: "450 MB",
    tags: ["oración", "enseñanza", "conferencia"],
  },
  {
    id: "4",
    title: "Imágenes para Presentaciones",
    description: "Pack de imágenes cristianas para uso en presentaciones",
    type: "image",
    category: "Recursos Visuales",
    author: "Equipo de Medios",
    uploadDate: "2024-01-05",
    downloads: 98,
    size: "25 MB",
    tags: ["imágenes", "presentaciones", "visual"],
  },
]

const typeIcons = {
  document: FileText,
  video: Video,
  audio: Music,
  image: ImageIcon,
}

export default function LibraryPage() {
  const [resources, setResources] = useState<Resource[]>(mockResources)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedType, setSelectedType] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const { toast } = useToast()

  const categories = ["all", "Liderazgo", "Música", "Enseñanza", "Recursos Visuales"]
  const types = ["all", "document", "video", "audio", "image"]

  const form = useForm<ResourceFormData>({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "document",
      category: "",
      tags: "",
    },
  })

  const onSubmit = async (data: ResourceFormData) => {
    try {
      // Simular subida de archivo
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const newResource: Resource = {
        id: Date.now().toString(),
        title: data.title,
        description: data.description,
        type: data.type,
        category: data.category,
        author: "Usuario Actual",
        uploadDate: new Date().toISOString().split("T")[0],
        downloads: 0,
        size: "0 MB",
        tags: data.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag),
      }

      setResources([newResource, ...resources])
      setIsAddDialogOpen(false)
      form.reset()

      toast({
        title: "Recurso subido exitosamente",
        description: "El recurso ha sido agregado a la biblioteca digital.",
      })
    } catch (error) {
      toast({
        title: "Error al subir recurso",
        description: "Hubo un problema al subir el recurso. Inténtalo de nuevo.",
        variant: "destructive",
      })
    }
  }

  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = selectedCategory === "all" || resource.category === selectedCategory
    const matchesType = selectedType === "all" || resource.type === selectedType

    return matchesSearch && matchesCategory && matchesType
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Biblioteca de Recursos</h1>
          <p className="text-muted-foreground">Gestiona y comparte recursos digitales de la iglesia</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Subir Recurso
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Subir Nuevo Recurso</DialogTitle>
              <DialogDescription>Agrega un nuevo recurso a la biblioteca digital</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título</FormLabel>
                      <FormControl>
                        <Input placeholder="Título del recurso" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe el contenido del recurso..." rows={3} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Recurso</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona el tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="document">📄 Documento</SelectItem>
                          <SelectItem value="video">🎥 Video</SelectItem>
                          <SelectItem value="audio">🎵 Audio</SelectItem>
                          <SelectItem value="image">🖼️ Imagen</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoría</FormLabel>
                      <FormControl>
                        <Input placeholder="ej: Liderazgo, Música, Enseñanza" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Etiquetas</FormLabel>
                      <FormControl>
                        <Input placeholder="ej: liderazgo, formación, manual" {...field} />
                      </FormControl>
                      <div className="text-sm text-muted-foreground">Separa las etiquetas con comas</div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <div className="space-y-2">
                    <div className="mx-auto h-12 w-12 text-gray-400">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 48 48">
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <div className="text-sm">
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <span className="text-blue-600 hover:text-blue-500">Selecciona un archivo</span>
                        <span className="text-gray-500"> o arrastra y suelta</span>
                      </label>
                      <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                    </div>
                    <p className="text-xs text-gray-500">PNG, JPG, PDF, MP4, MP3 hasta 100MB</p>
                  </div>
                </div>

                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? (
                      <>Subiendo...</>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Subir Recurso
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros y búsqueda */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar recursos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category === "all" ? "Todas las categorías" : category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            {types.map((type) => (
              <SelectItem key={type} value={type}>
                {type === "all"
                  ? "Todos los tipos"
                  : type === "document"
                    ? "Documentos"
                    : type === "video"
                      ? "Videos"
                      : type === "audio"
                        ? "Audio"
                        : "Imágenes"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Recursos</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resources.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documentos</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resources.filter((r) => r.type === "document").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Videos</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resources.filter((r) => r.type === "video").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Descargas</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resources.reduce((sum, r) => sum + r.downloads, 0)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de recursos */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredResources.map((resource) => {
          const IconComponent = typeIcons[resource.type]
          return (
            <Card key={resource.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <IconComponent className="h-5 w-5 text-muted-foreground" />
                    <Badge variant="secondary">{resource.category}</Badge>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
                <CardTitle className="text-lg">{resource.title}</CardTitle>
                <CardDescription>{resource.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Por: {resource.author}</span>
                    <span>{resource.size}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{resource.uploadDate}</span>
                    <span>{resource.downloads} descargas</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {resource.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredResources.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-sm font-semibold">No se encontraron recursos</h3>
          <p className="mt-1 text-sm text-muted-foreground">Intenta ajustar los filtros de búsqueda</p>
        </div>
      )}
    </div>
  )
}
