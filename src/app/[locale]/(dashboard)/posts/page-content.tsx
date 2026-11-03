"use client";

import type React from "react";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Search,
  Calendar,
  Eye,
  Heart,
  MessageCircle,
  Edit,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

const postsData = [
  {
    id: 1,
    title: "La Importancia de la Oración en Tiempos Difíciles",
    excerpt:
      "Reflexión sobre cómo la oración nos fortalece y nos conecta con Dios durante los momentos más desafiantes de nuestras vidas.",
    content:
      "En los momentos más difíciles de nuestras vidas, la oración se convierte en nuestro refugio y fortaleza...",
    author: "Pastor Juan",
    date: "2024-01-15",
    category: "Reflexión",
    status: "Publicado",
    views: 342,
    likes: 28,
    comments: 12,
    featured: true,
  },
  {
    id: 2,
    title: "Testimonio: Cómo Dios Cambió Mi Vida",
    excerpt:
      "La historia de transformación de María, quien encontró esperanza y propósito a través de la fe.",
    content:
      "Mi vida cambió completamente cuando decidí entregar mi corazón a Jesús...",
    author: "María García",
    date: "2024-01-12",
    category: "Testimonio",
    status: "Publicado",
    views: 189,
    likes: 45,
    comments: 8,
    featured: false,
  },
  {
    id: 3,
    title: "Estudio Bíblico: El Amor de Dios",
    excerpt:
      "Profundizando en las Escrituras para entender la magnitud del amor incondicional de Dios.",
    content: "El amor de Dios es un tema central en toda la Biblia...",
    author: "Líder Carlos",
    date: "2024-01-10",
    category: "Estudio Bíblico",
    status: "Borrador",
    views: 0,
    likes: 0,
    comments: 0,
    featured: false,
  },
];

type Post = (typeof postsData)[number];

export default function PostsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(
      selectedPost ? "Publicación actualizada" : "Publicación creada",
      {
        description: selectedPost
          ? "La publicación ha sido actualizada exitosamente."
          : "La nueva publicación ha sido creada exitosamente.",
      },
    );
    setIsDialogOpen(false);
    setSelectedPost(null);
  };

  const handleEdit = (post: Post) => {
    setSelectedPost(post);
    setIsDialogOpen(true);
  };

  const handleDelete = (_postId: number) => {
    toast.error("Publicación eliminada", {
      description: "La publicación ha sido eliminada exitosamente.",
    });
  };

  const filteredPosts = postsData.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "all" ||
      post.category.toLowerCase().replace(" ", "-") === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Publicaciones</h1>
          <p className="text-muted-foreground">
            Blog de reflexiones, testimonios y estudios bíblicos
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedPost(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Publicación
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedPost
                  ? "Editar Publicación"
                  : "Crear Nueva Publicación"}
              </DialogTitle>
              <DialogDescription>
                {selectedPost
                  ? "Actualiza el contenido de la publicación."
                  : "Crea una nueva publicación para el blog."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título</Label>
                  <Input
                    id="title"
                    placeholder="Título de la publicación"
                    defaultValue={selectedPost?.title || ""}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="excerpt">Resumen</Label>
                  <Textarea
                    id="excerpt"
                    placeholder="Breve descripción de la publicación..."
                    defaultValue={selectedPost?.excerpt || ""}
                    rows={2}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content">Contenido</Label>
                  <Textarea
                    id="content"
                    placeholder="Contenido completo de la publicación..."
                    defaultValue={selectedPost?.content || ""}
                    rows={8}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Categoría</Label>
                    <Select
                      defaultValue={
                        selectedPost?.category
                          ?.toLowerCase()
                          .replace(" ", "-") || ""
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reflexión">Reflexión</SelectItem>
                        <SelectItem value="testimonio">Testimonio</SelectItem>
                        <SelectItem value="estudio-bíblico">
                          Estudio Bíblico
                        </SelectItem>
                        <SelectItem value="devocional">Devocional</SelectItem>
                        <SelectItem value="enseñanza">Enseñanza</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="author">Autor</Label>
                    <Input
                      id="author"
                      placeholder="Nombre del autor"
                      defaultValue={selectedPost?.author || ""}
                      required
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="publish"
                      defaultChecked={selectedPost?.status === "Publicado"}
                    />
                    <Label htmlFor="publish">Publicar</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="featured"
                      defaultChecked={selectedPost?.featured}
                    />
                    <Label htmlFor="featured">Destacar</Label>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">
                  {selectedPost
                    ? "Actualizar Publicación"
                    : "Crear Publicación"}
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
            <CardTitle className="text-sm font-medium">
              Total Publicaciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18</div>
            <p className="text-xs text-muted-foreground">+3 este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Vistas Totales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,341</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Me Gusta</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comentarios</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89</div>
            <p className="text-xs text-muted-foreground">Total</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar publicaciones..."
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
            <SelectItem value="reflexión">Reflexiones</SelectItem>
            <SelectItem value="testimonio">Testimonios</SelectItem>
            <SelectItem value="estudio-bíblico">Estudios Bíblicos</SelectItem>
            <SelectItem value="devocional">Devocionales</SelectItem>
            <SelectItem value="enseñanza">Enseñanzas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista de publicaciones */}
      <div className="space-y-4">
        {filteredPosts.map((post) => (
          <Card key={post.id} className={post.featured ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CardTitle className="text-lg">{post.title}</CardTitle>
                    {post.featured && (
                      <Badge variant="default">Destacado</Badge>
                    )}
                    <Badge
                      variant={
                        post.category === "Reflexión"
                          ? "default"
                          : post.category === "Testimonio"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {post.category}
                    </Badge>
                    <Badge
                      variant={
                        post.status === "Publicado" ? "default" : "secondary"
                      }
                    >
                      {post.status}
                    </Badge>
                  </div>
                  <CardDescription className="mb-3">
                    {post.excerpt}
                  </CardDescription>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <Avatar className="h-6 w-6 mr-2">
                        <AvatarImage src="/placeholder.svg" alt={post.author} />
                        <AvatarFallback>
                          {post.author
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      {post.author}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="mr-1 h-3 w-3" />
                      {post.date}
                    </div>
                    <div className="flex items-center">
                      <Eye className="mr-1 h-3 w-3" />
                      {post.views} vistas
                    </div>
                    <div className="flex items-center">
                      <Heart className="mr-1 h-3 w-3" />
                      {post.likes}
                    </div>
                    <div className="flex items-center">
                      <MessageCircle className="mr-1 h-3 w-3" />
                      {post.comments}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(post)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(post.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
