'use client'

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Plus, TerminalIcon } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import { NewsFormData } from "@/modules/news/validations";
import ChurchField from "@/components/forms/ChurchField";
import DateField from "@/components/forms/DateField";
import { NotificationRecipientsField } from "@/modules/events/components/notification-recipients-field";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import AIFileUpload, { UploadedFile } from "@/components/ui/ai-file-upload";
import { useEffect, useState } from "react";
import { useSettings } from "@/context/settings-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast";
import { filesApi } from "@/modules/storage-manager/api/files";

interface NewsFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<NewsFormData>;
  onSubmit: (data: NewsFormData) => Promise<void>;
  selectedNews: any | null;
  onReset: () => void;
}

export function NewsFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedNews,
  onReset
}: NewsFormDialogProps) {
  const { toast } = useToast()
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const { get } = useSettings()
  const folderId = get<string>('media_gallery_folder')
  const isFolderIdValid = folderId && parseInt(folderId) > 0

  useEffect(() => {
    if (selectedNews?.file && selectedNews.file.url) {
      setFiles([{
        id: String(selectedNews.fileId || 'existing'),
        file: { name: selectedNews.file.name, type: selectedNews.file.type || 'image/jpeg', size: selectedNews.file.size || 0 } as File,
        preview: selectedNews.file.url,
        status: "completed",
        progress: 100,
      }]);
    } else {
      setFiles([]);
    }
  }, [selectedNews]);

  const handleRemove = async (fileId: string) => {
    const currentFileId = form.getValues('fileId');
    if (currentFileId && String(currentFileId) === fileId) {
      try {
        await filesApi.delete(currentFileId);
        toast({
          title: "Archivo eliminado",
          description: "La imagen ha sido eliminada correctamente.",
        })
      } catch (error) {
        console.error("Error deleting file:", error);
        toast({
          title: "Error",
          description: "No se pudo eliminar la imagen del servidor.",
          variant: "destructive"
        })
      }
    }
    setFiles([]);
    form.setValue('fileId', null);
  };

  const handleUpload = async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    if (!isFolderIdValid) {
      toast({
        title: "Error de configuración",
        description: "No se ha configurado una carpeta para la galería multimedia.",
        variant: "destructive"
      })
      return
    }

    const churchId = form.getValues('churchId');

    if (!churchId) {
      toast({
        title: "Requerido",
        description: "Por favor seleccione una iglesia antes de subir archivos.",
        variant: "destructive"
      })
      return
    }

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folderId', folderId)
      formData.append('ownerChurchId', String(churchId))
      formData.append('name', file.name)

      const data = await filesApi.upload(formData);

      if (data.data?.id) {
        form.setValue('fileId', data.data.id)

        const newUploadedFile: UploadedFile = {
          id: String(data.data.id),
          file: file,
          preview: URL.createObjectURL(file), // We can use local preview
          status: 'completed',
          progress: 100
        }
        setFiles([newUploadedFile])

        toast({
          title: "Éxito",
          description: "Imagen subida correctamente.",
        })
      }

    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Error al subir",
        description: error instanceof Error ? error.message : "No se pudo subir la imagen.",
        variant: "destructive"
      })
    }
  }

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
              <DialogTitle>{selectedNews ? "Editar Noticia" : "Crear Nueva Noticia"}</DialogTitle>
              <DialogDescription>
                {selectedNews ? "Actualiza la información de la noticia." : "Crea una nueva noticia o anuncio."}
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
                          <Textarea placeholder="Contenido de la noticia..." rows={5} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <ChurchField form={form as any} name="churchId" label="Iglesia" placeholder="Selecciona una iglesia" />


                  <div className="space-y-2">
                    <Label>Imagen</Label>
                    {isFolderIdValid && form.watch('churchId') ? (
                      <AIFileUpload
                        uploadedFiles={files}
                        onFileRemove={handleRemove}
                        maxFiles={1}
                        onFilesSelected={handleUpload}
                        acceptedTypes={["image/*"]}
                        title="Subir imágen"
                        description="Sube imágene para la noticia"
                      />
                    ) : !isFolderIdValid ? (
                      <Alert variant="destructive">
                        <TerminalIcon className="h-4 w-4" />
                        <AlertTitle>¡Advertencia!</AlertTitle>
                        <AlertDescription>
                          No se ha configurado una carpeta para subir imágenes. Por favor, configúrela en los ajustes del sistema.
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <Alert>
                        <TerminalIcon className="h-4 w-4" />
                        <AlertTitle>Información</AlertTitle>
                        <AlertDescription>
                          Seleccione una iglesia antes de subir una imagen.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>

                  <DateField
                    form={form}
                    name="date"
                    label="Fecha"
                    placeholder="Fecha"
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
                                <SelectValue placeholder="Seleccionar categoría" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="anuncio">Anuncio</SelectItem>
                              <SelectItem value="evento">Evento</SelectItem>
                              <SelectItem value="interno">Interno</SelectItem>
                              <SelectItem value="campaña">Campaña</SelectItem>
                              <SelectItem value="testimonio">Testimonio</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="visibility"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Visibilidad</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar visibilidad" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="publico">Público</SelectItem>
                              <SelectItem value="privado">Privado (Solo miembros)</SelectItem>
                              <SelectItem value="solo_líderes">Solo Líderes</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="pt-4 border-t">
                    <h3 className="text-sm font-medium mb-4">Notificaciones</h3>
                    <NotificationRecipientsField form={form as any} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Guardando..." : selectedNews ? "Actualizar Noticia" : "Crear Noticia"}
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
