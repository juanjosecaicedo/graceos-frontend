"use client";

import {useEffect, useState} from "react";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import {useForm} from "react-hook-form";
import ChurchMultiSelect from "@/components/forms/ChurchMultiSelect";
import {filesApi} from "@/modules/storage-manager/api/files";
import {Alert, AlertDescription} from "@/components/ui/alert";
import {TriangleAlert} from "lucide-react";
import {Form} from "@/components/ui/form";
import {z} from "zod";
import {zodResolver} from "@hookform/resolvers/zod";

interface FilePrivacyDialogProps {
  open: boolean;
  fileId: number | null;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

interface PrivacyForm {
  churchIds: number[];
}

const formSchema = z.object({
  churchIds: z.array(z.number(), {
    message: "Debe seleccionar al menos una iglesia",
  }),
})

export function FilePrivacyDialog({open, fileId, onOpenChange, onSaved}: FilePrivacyDialogProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {churchIds: []},
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!open || !fileId) return;
      setError(null);
      setLoading(true);
      try {
        const ids = await filesApi.getVisibility(fileId);
        if (mounted) {
          form.reset({churchIds: ids});
        }
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "No se pudo cargar la privacidad del archivo");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, fileId]);

  const onSubmit = async (values: PrivacyForm) => {
    if (!fileId) return;
    setError(null);
    setLoading(true);
    try {
      await filesApi.setVisibility(fileId, values.churchIds || []);
      onSaved?.();
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar la privacidad");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">Privacidad del archivo</DialogTitle>
          <DialogDescription className="text-base">
            Selecciona las iglesias que podrán ver este archivo. Si no seleccionas ninguna, el archivo será público
            para todas las iglesias.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive" className="mb-2">
            <TriangleAlert/>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Form {...form} >
          <form
            className="flex flex-col gap-4"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <div className="grid gap-3 w-full">
              <Label>Iglesias con acceso</Label>
              <ChurchMultiSelect
                form={form}
                name="churchIds"
                label=""
                placeholder="Seleccione iglesias"
                emptyMessage="No hay iglesias"
                defaultValue={form.getValues("churchIds")}
                onSelectAction={(vals) => form.setValue("churchIds", vals)}
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
