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
import { EventFormData } from "@/modules/events/validations";
import ChurchField from "@/components/forms/ChurchField";
import { NotificationRecipientsField } from "@/modules/events/components/notification-recipients-field";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import AIFileUpload, { UploadedFile } from "@/components/ui/ai-file-upload";
import { useEffect, useState } from "react";
import { useSettings } from "@/context/settings-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast";
import { filesApi } from "@/modules/storage-manager/api/files";


import { useTranslation } from "@/context/i18n-context";

interface EventFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  form: UseFormReturn<EventFormData>;
  onSubmit: (data: EventFormData) => Promise<void>;
  selectedEvent: any | null;
  onReset: () => void;
  canCreate: boolean;
}

export function EventFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedEvent,
  onReset,
  canCreate
}: EventFormDialogProps) {


  const { toast } = useToast()
  const { t } = useTranslation()
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const { get } = useSettings()
  const folderId = get<string>('media_gallery_folder')
  const isFolderIdValid = folderId && parseInt(folderId) > 0

  useEffect(() => {
    if (selectedEvent?.file && selectedEvent.file.url) {
      setFiles([{
        id: String(selectedEvent.fileId || 'existing'),
        file: { name: selectedEvent.file.name, type: selectedEvent.file.type || 'image/jpeg', size: selectedEvent.file.size || 0 } as File,
        preview: selectedEvent.file.url,
        status: "completed",
        progress: 100,
      }]);
    } else {
      setFiles([]);
    }
  }, [selectedEvent]);

  const handleRemove = async (fileId: string) => {
    // If the file being removed has a numeric ID (meaning it's from DB), delete it via API
    // If it's the one currently in form value
    const currentFileId = form.getValues('fileId');
    if (currentFileId && String(currentFileId) === fileId) {
      try {
        await filesApi.delete(currentFileId);
        toast({
          title: t("events.messages.upload_delete_success"),
          description: t("events.messages.upload_delete_success"),
        })
      } catch (error) {
        console.error("Error deleting file:", error);
        toast({
          title: "Error",
          description: t("events.messages.upload_delete_error"),
          variant: "destructive"
        })
      }
    }
    setFiles([]);
    form.setValue('fileId', undefined);
  };


  const handleUpload = async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    if (!isFolderIdValid) {
      toast({
        title: "Error",
        description: t("events.messages.upload_error"),
        variant: "destructive"
      })
      return
    }

    const churchId = form.getValues('churchId');

    if (!churchId) {
      toast({
        title: "Error",
        description: t("events.messages.upload_church_error"),
        variant: "destructive"
      })
      return
    }

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folderId', folderId)
      formData.append('ownerChurchId', String(churchId))
      formData.append('name', file.name) // Optional name override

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
          title: "Ok",
          description: t("events.messages.upload_success"),
        })
      }

    } catch (error) {
      console.error("Upload error:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : t("events.messages.upload_delete_error"),
        variant: "destructive"
      })
    }
  }
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        {canCreate && (
          <Button onClick={onReset}>
            <Plus className="mr-2 h-4 w-4" />
            {t("events.form.btn_new")}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[calc(100vh-5rem)] overflow-y-auto">
        <ScrollArea className="flex max-h-full flex-col">
          <DialogHeader>
            <DialogTitle>{selectedEvent ? t("events.form.edit") : t("events.form.create")}</DialogTitle>
            <DialogDescription>
              {selectedEvent
                ? t("events.form.edit_desc")
                : t("events.form.create_desc")}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="grid gap-4 py-4 px-1">
                <div className="space-y-2">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("events.form.title_label")}</FormLabel>
                        <FormControl>
                          <Input placeholder={t("events.form.title_placeholder")} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">{t("events.form.desc_label")}</Label>
                  <Textarea
                    id="description"
                    placeholder={t("events.form.desc_placeholder")}
                    rows={3}
                    {...form.register("description")}
                  />
                  {form.formState.errors.description && (
                    <p className="text-sm text-red-500">{form.formState.errors.description.message}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">{t("events.form.start_label")}</Label>
                    <Input
                      id="start"
                      type="datetime-local"
                      {...form.register("start")}
                      className={form.formState.errors.start ? "border-red-500" : ""}
                    />
                    {form.formState.errors.start && (
                      <p className="text-sm text-red-500">{form.formState.errors.start.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="time">{t("events.form.end_label")}</Label>
                    <Input
                      id="end"
                      type="datetime-local"
                      {...form.register("end")}
                      className={form.formState.errors.end ? "border-red-500" : ""}
                    />
                    {form.formState.errors.end && (
                      <p className="text-sm text-red-500">{form.formState.errors.end.message}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">{t("events.form.location_label")}</Label>
                  <Input
                    id="location"
                    placeholder={t("events.form.location_placeholder")}
                    {...form.register("location")}
                    className={form.formState.errors.location ? "border-red-500" : ""}
                  />
                  {form.formState.errors.location && (
                    <p className="text-sm text-red-500">{form.formState.errors.location.message}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="type">{t("events.form.category_label")}</Label>
                    <Select value={form.watch("category")}
                      onValueChange={(value) => form.setValue("category", value as any)}>
                      <SelectTrigger className={cn("w-full", form.formState.errors.category && "border-red-500")}>
                        <SelectValue placeholder={t("events.form.category_placeholder")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="culto">Culto</SelectItem>
                        <SelectItem value="conferencia">Conferencia</SelectItem>
                        <SelectItem value="retiro">Retiro</SelectItem>
                        <SelectItem value="reunión">Reunión</SelectItem>
                        <SelectItem value="evento_especial">Evento Especial</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.category && (
                      <p className="text-sm text-red-500">{form.formState.errors.category.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expectedAttendees">{t("events.form.attendees_label")}</Label>
                    <Input
                      id="expectedAttendees"
                      type="number"
                      placeholder={t("events.form.attendees_placeholder")}
                      onChange={(e) => {
                        var value = e.target.value
                        if (!value) true
                        form.setValue("expectedAttendees", parseInt(value))
                      }}
                    />
                    {form.formState.errors.expectedAttendees && (
                      <p className="text-sm text-red-500">{form.formState.errors.expectedAttendees.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <ChurchField form={form} name="churchId" label={t("events.form.church_label")} placeholder={t("events.form.church_placeholder")} />
                </div>
                <div>
                  {(isFolderIdValid && form.watch('churchId')) && (
                    <AIFileUpload
                      uploadedFiles={files}
                      onFileRemove={handleRemove}
                      acceptedTypes={["image/*"]}
                      title={t("events.form.upload_title")}
                      description={t("events.form.upload_desc")}
                      maxFiles={1}
                      onFilesSelected={handleUpload}
                    />
                  )}
                  {!isFolderIdValid && (
                    <Alert variant="destructive">
                      <TerminalIcon />
                      <AlertTitle>{t("events.form.upload_warning_title")}</AlertTitle>
                      <AlertDescription>
                        {t("events.form.upload_warning_desc")}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
                <div className="space-y-2">
                  <NotificationRecipientsField form={form} />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? t("events.form.btn_saving") : selectedEvent ? t("events.form.btn_update") : t("events.form.btn_create")}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
