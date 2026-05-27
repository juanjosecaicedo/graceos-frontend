'use client';

import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {FolderPlus} from 'lucide-react';
import {FolderSelector} from './folder-selector';
import {useSearchParams} from "next/navigation";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {FolderFormData, folderSchema} from "@/modules/storage-manager/validations/folder";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {Input} from "@/components/ui/input"
import {ColorSelectField} from "@/components/forms/ColorSelectField";
import {useQueryClient} from "@tanstack/react-query";

export function CreateFolderDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const searchParams = useSearchParams();
  const folderId = searchParams.get('id') || '';
  const [parentId, setParentId] = useState('');
  const form = useForm<FolderFormData>({
    resolver: zodResolver(folderSchema),
    defaultValues: {
      name: '',
      parent_id: folderId ? parseInt(folderId) : undefined,
      color: '#3b82f6'
    }
  })

  const queryClient = useQueryClient();

  const onSubmit = async (values: FolderFormData) => {
    try {
      const response = await fetch('/api/folders', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(values)
      });

      if (response.ok) {
        await queryClient.invalidateQueries({
          queryKey: ['folder-contents'],
        });

        await queryClient.invalidateQueries({
          queryKey: ['folder-tree']
        });

        setOpen(false);
        form.reset();
        setParentId('');
      }
    } catch (error) {
      console.error('Error al crear carpeta:', error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <FolderPlus className="h-4 w-4 mr-2"/>
          Nueva Carpeta
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Crear nueva carpeta</DialogTitle>
          <DialogDescription>
            Ingresa el nombre de la carpeta y selecciona dónde crearla.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='w-full max-w-md space-y-6'>
            <FormField
              control={form.control}
              name="name"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Nombre de la carpeta</FormLabel>
                  <FormControl>
                    <Input placeholder="Nombre de la carpeta" {...field} />
                  </FormControl>
                  <FormDescription>
                    Este es el nombre que verás en tu aplicación.
                  </FormDescription>
                  <FormMessage/>
                </FormItem>
              )}
            />

            <ColorSelectField control={form.control} name="color" label="Color de la carpeta"/>

            <FormField
              control={form.control}
              name="parent_id"
              render={({field}) => (
                <FormItem>
                  <FormLabel>Carpeta padre</FormLabel>
                  <FormControl>
                    <FolderSelector
                      value={parentId}
                      onValueChange={(value) => {
                        form.setValue('parent_id', value ? parseInt(value) : undefined);
                        setParentId(value);
                      }}
                      placeholder="Selecciona una carpeta"
                    />
                  </FormControl>
                </FormItem>
              )}
            />


            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                Crear carpeta
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}