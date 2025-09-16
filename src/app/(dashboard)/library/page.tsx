"use client"

import {useEffect, useState} from "react"
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {Button} from "@/components/ui/button"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Badge} from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {Textarea} from "@/components/ui/textarea"
import {BookOpen, FileText, Music, Video, ImageIcon, Download, Search, Plus} from "lucide-react"
import {useToast} from "@/hooks/use-toast"
import {resourceSchema, type ResourceFormData} from "@/lib/validations"
import {Base64File, FileDropzone} from "@/components/forms/FileDropzone";
import { Checkbox } from "@/components/ui/checkbox"
import { apiClient } from "@/lib/api-client"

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

interface ChurchOption {
  id: number
  name: string
}


const typeIcons = {
  document: FileText,
  video: Video,
  audio: Music,
  image: ImageIcon,
}

export default function LibraryPage() {
  const [resources, setResources] = useState<Resource[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedType, setSelectedType] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [churches, setChurches] = useState<ChurchOption[]>([])
  const [selectedChurchIds, setSelectedChurchIds] = useState<number[]>([])
  const [allChurches, setAllChurches] = useState(false)
  const {toast} = useToast()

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
      allowedChurchIds: [],
      allChurches: false,
      fileUrl: "",

    },
  })

  useEffect(() => {
    form.setValue('allChurches', allChurches)
  }, [allChurches, form])


  useEffect(() => {
    const load = async () => {
      setIsLoading(true)
      try {
        // Load resources
        const res = await apiClient.resources.getAll({ perPage: 50 })
        const items: Resource[] = (res.data || []).map((r: any) => ({
          id: String(r.id),
          title: r.title,
          description: r.description,
          type: r.type,
          category: r.category,
          author: r.authorName || "",
          uploadDate: (r.createdAt || "").toString().slice(0, 10),
          downloads: Number(r.downloads || 0),
          size: r.sizeBytes ? `${Math.max(1, Math.round((Number(r.sizeBytes) / (1024 * 1024)) * 10) / 10)} MB` : "0 MB",
          tags: Array.isArray(r.tags) ? r.tags : [],
        }))
        setResources(items)

        // Load churches for visibility
        const fc = await apiClient.fields.churches()
        const churchItems: ChurchOption[] = (fc.data || []).map((c: any) => ({ id: Number(c.id), name: c.name || `Iglesia ${c.id}` }))
        setChurches(churchItems)
      } catch (e) {
        console.error(e)
        toast({ title: "Error", description: "No se pudieron cargar los recursos o iglesias", variant: "destructive" })
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const onSubmit = async (data: ResourceFormData) => {
    try {
      setIsLoading(true)
      // TODO: manejar subida real de archivos si aplica
      const payload = {
        ...data,
        allowedChurchIds: allChurches ? [] : selectedChurchIds,
        allChurches,
      }
      await apiClient.resources.create(payload)

      // Refrescar lista
      const res = await apiClient.resources.getAll({ perPage: 50 })
      const items: Resource[] = (res.data || []).map((r: any) => ({
        id: String(r.id),
        title: r.title,
        description: r.description,
        type: r.type,
        category: r.category,
        author: r.authorName || "",
        uploadDate: (r.createdAt || "").toString().slice(0, 10),
        downloads: Number(r.downloads || 0),
        size: r.sizeBytes ? `${Math.max(1, Math.round((Number(r.sizeBytes) / (1024 * 1024)) * 10) / 10)} MB` : "0 MB",
        tags: Array.isArray(r.tags) ? r.tags : [],
      }))
      setResources(items)

      setIsAddDialogOpen(false)
      form.reset()
      setSelectedChurchIds([])
      setAllChurches(false)

      toast({
        title: "Recurso subido exitosamente",
        description: "El recurso ha sido agregado a la biblioteca digital.",
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Error al subir recurso",
        description: "Hubo un problema al subir el recurso. Inténtalo de nuevo.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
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
              <Plus className="mr-2 h-4 w-4"/>
              Subir Recurso
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]  max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Subir Nuevo Recurso</DialogTitle>
              <DialogDescription>Agrega un nuevo recurso a la biblioteca digital</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Título</FormLabel>
                      <FormControl>
                        <Input placeholder="Título del recurso" {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Descripción</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe el contenido del recurso..." rows={3} {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="type"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Tipo de Recurso</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona el tipo"/>
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="document">📄 Documento</SelectItem>
                          <SelectItem value="video">🎥 Video</SelectItem>
                          <SelectItem value="audio">🎵 Audio</SelectItem>
                          <SelectItem value="image">🖼️ Imagen</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Categoría</FormLabel>
                      <FormControl>
                        <Input placeholder="ej: Liderazgo, Música, Enseñanza" {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tags"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Etiquetas</FormLabel>
                      <FormControl>
                        <Input placeholder="ej: liderazgo, formación, manual" {...field} />
                      </FormControl>
                      <div className="text-sm text-muted-foreground">Separa las etiquetas con comas</div>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FileDropzone
                  accept="image/png,image/jpeg,application/pdf,video/mp4,audio/mpeg"
                  maxSizeMB={100}
                  onFileSelect={(file: Base64File | null) => {
                    if (file) {
                      console.log("Archivo base64:", file.base64)
                    }
                  }}
                />

                {/* Permisos de visibilidad */}
                <div className="space-y-2">
                  <FormItem>
                    <FormLabel>Iglesias con acceso</FormLabel>
                    <div className="flex items-center gap-2 mb-2">
                      <Checkbox id="all-churches" checked={allChurches} onCheckedChange={(v) => {
                        const val = Boolean(v)
                        setAllChurches(val)
                        if (val) setSelectedChurchIds([])
                      }} />
                      <label htmlFor="all-churches" className="text-sm">Todas las iglesias</label>
                      {!allChurches && (
                        <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedChurchIds(churches.map(c => c.id))}>
                          Seleccionar todas
                        </Button>
                      )}
                    </div>
                    {!allChurches && (
                      <div className="max-h-40 overflow-auto border rounded-md p-2 space-y-2">
                        {churches.map((c) => (
                          <div key={c.id} className="flex items-center gap-2">
                            <Checkbox
                              id={`church-${c.id}`}
                              checked={selectedChurchIds.includes(c.id)}
                              onCheckedChange={(v) => {
                                const checked = Boolean(v)
                                setSelectedChurchIds((prev) =>
                                  checked ? Array.from(new Set([...prev, c.id])) : prev.filter((id) => id !== c.id)
                                )
                              }}
                            />
                            <label htmlFor={`church-${c.id}`} className="text-sm">{c.name}</label>
                          </div>
                        ))}
                        {churches.length === 0 && (
                          <div className="text-xs text-muted-foreground">No hay iglesias para seleccionar</div>
                        )}
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                </div>

                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting || isLoading}>
                    {form.formState.isSubmitting || isLoading ? (
                      <>Guardando...</>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4"/>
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
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
          <Input
            placeholder="Buscar recursos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Categoría"/>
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
            <SelectValue placeholder="Tipo"/>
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
            <BookOpen className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resources.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documentos</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resources.filter((r) => r.type === "document").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Videos</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resources.filter((r) => r.type === "video").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Descargas</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground"/>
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
                    <IconComponent className="h-5 w-5 text-muted-foreground"/>
                    <Badge variant="secondary">{resource.category}</Badge>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4"/>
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
          <BookOpen className="mx-auto h-12 w-12 text-muted-foreground"/>
          <h3 className="mt-2 text-sm font-semibold">No se encontraron recursos</h3>
          <p className="mt-1 text-sm text-muted-foreground">Intenta ajustar los filtros de búsqueda</p>
        </div>
      )}
    </div>
  )
}
