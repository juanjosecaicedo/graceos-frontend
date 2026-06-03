'use client'

import { useEffect, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { Plus, TerminalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import AIFileUpload, { UploadedFile } from "@/components/ui/ai-file-upload";

import { NewsFormData } from "@/modules/news/validations";
import { NewsResource } from "@/modules/news/types";
import { useSettings } from "@/context/settings-context";
import { useToast } from "@/hooks/use-toast";
import { filesApi } from "@/modules/storage-manager/api/files";
import ChurchField from "@/components/forms/ChurchField";

interface NewsFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<NewsFormData>;
  onSubmit: (data: NewsFormData) => Promise<void>;
  selectedNews: NewsResource | null;
  onReset: () => void;
}

export function NewsFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedNews,
  onReset,
}: NewsFormDialogProps) {
  const { toast } = useToast();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const { get } = useSettings();
  const folderId = get<string>("media_gallery_folder");
  const isFolderIdValid = folderId && parseInt(folderId) > 0;

  useEffect(() => {
    const fileResource = selectedNews?.attributes.file?.data;
    if (fileResource) {
      const attrs = fileResource.attributes;
      const mockFile = new File([], attrs.name, { type: attrs.file_type });
      setFiles([{
        id: String(selectedNews!.attributes.file_id),
        file: mockFile,
        preview: attrs.url,
        status: "completed",
        progress: 100,
      }]);
    } else {
      setFiles([]);
    }
  }, [selectedNews]);

  const handleRemove = async (fileId: string) => {
    const currentFileId = form.getValues("file_id");
    if (currentFileId && String(currentFileId) === fileId) {
      try {
        await filesApi.delete(currentFileId);
        toast({ title: "Imagen eliminada correctamente." });
      } catch {
        toast({ title: "No se pudo eliminar la imagen.", variant: "destructive" });
      }
    }
    setFiles([]);
    form.setValue("file_id", null);
  };

  const handleUpload = async (uploadFiles: File[]) => {
    const file = uploadFiles[0];
    if (!file) return;
    if (!isFolderIdValid) {
      toast({ title: "Configura una carpeta multimedia en los ajustes.", variant: "destructive" });
      return;
    }
    const church_id = form.getValues("church_id");
    if (!church_id) {
      toast({ title: "Selecciona una iglesia antes de subir una imagen.", variant: "destructive" });
      return;
    }

    const tempId = Math.random().toString(36).substring(7);
    const localPreview = URL.createObjectURL(file);
    setFiles([{ id: tempId, file, preview: localPreview, status: "uploading", progress: 0 }]);

    let simulated = 0;
    const interval = setInterval(() => {
      simulated = Math.min(simulated + Math.random() * 20, 85);
      setFiles(prev => prev.map(f => f.id === tempId ? { ...f, progress: Math.round(simulated) } : f));
    }, 300);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder_id", folderId);
      formData.append("owner_church_id", String(church_id));
      const data = await filesApi.upload(formData) as any;
      clearInterval(interval);

      const fileData = data?.file?.data;
      const fileId = fileData?.id;
      const serverUrl = fileData?.attributes?.url;

      if (fileId) {
        form.setValue("file_id", fileId);
        if (serverUrl) URL.revokeObjectURL(localPreview);
        setFiles([{
          id: String(fileId),
          file,
          preview: serverUrl || localPreview,
          status: "completed",
          progress: 100,
        }]);
        toast({ title: "Imagen subida correctamente." });
      }
    } catch (error) {
      clearInterval(interval);
      setFiles([{ id: tempId, file, preview: localPreview, status: "error", error: "Error al subir" }]);
      toast({
        title: "Error al subir la imagen.",
        description: error instanceof Error ? error.message : undefined,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Noticia
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] p-0 flex flex-col">
        <ScrollArea className="flex-1 overflow-y-auto">
          <div className="p-6">
            <DialogHeader>
              <DialogTitle>{selectedNews ? "Editar Noticia" : "Nueva Noticia"}</DialogTitle>
              <DialogDescription>
                {selectedNews
                  ? "Actualiza la información de la noticia."
                  : "Completa los campos para crear una nueva noticia."}
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid gap-4 py-4">

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Título</FormLabel>
                        <FormControl>
                          <Input placeholder="Título de la noticia" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contenido</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Escribe el contenido de la noticia..." rows={5} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <ChurchField
                    form={form as any}
                    name="church_id"
                    label="Iglesia"
                    placeholder="Selecciona una iglesia"
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Categoría</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="announcement">Anuncio</SelectItem>
                              <SelectItem value="event">Evento</SelectItem>
                              <SelectItem value="internal">Interno</SelectItem>
                              <SelectItem value="campaign">Campaña</SelectItem>
                              <SelectItem value="testimony">Testimonio</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estado</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="draft">Borrador</SelectItem>
                              <SelectItem value="published">Publicada</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="published_at"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fecha de publicación</FormLabel>
                        <FormControl>
                          <Input
                            type="datetime-local"
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value || null)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Imagen</label>
                    {isFolderIdValid ? (
                      <AIFileUpload
                        uploadedFiles={files}
                        onFileRemove={handleRemove}
                        maxFiles={1}
                        onFilesSelected={handleUpload}
                        acceptedTypes={["image/*"]}
                        title="Subir imagen"
                        description="Sube una imagen para la noticia"
                      />
                    ) : (
                      <Alert variant="destructive">
                        <TerminalIcon className="h-4 w-4" />
                        <AlertTitle>Advertencia</AlertTitle>
                        <AlertDescription>
                          No hay una carpeta multimedia configurada. Configúrala en los ajustes del sistema.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>

                  <div className="pt-2 border-t">
                    <p className="text-sm font-medium mb-1">Destinatarios de notificación</p>
                    <FormField
                      control={form.control}
                      name="notification_recipients.options"
                      render={({ field }) => (
                        <FormItem>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar destinatarios" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="all">Todos</SelectItem>
                              <SelectItem value="local_church">Iglesia local</SelectItem>
                              <SelectItem value="members">Miembros</SelectItem>
                              <SelectItem value="church_leaders">Líderes</SelectItem>
                              <SelectItem value="teams">Equipos</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                </div>

                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting
                      ? "Guardando..."
                      : selectedNews
                        ? "Actualizar Noticia"
                        : "Crear Noticia"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
