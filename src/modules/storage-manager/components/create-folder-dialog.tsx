'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { FolderPlus } from 'lucide-react';
import { FolderSelector } from './folder-selector';
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FolderFormData, folderSchema } from "@/modules/storage-manager/validations/folder";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ColorSelectField } from "@/components/forms/ColorSelectField";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";

export function CreateFolderDialog() {
  const [open, setOpen] = useState(false);
  const searchParams = useSearchParams();
  const folderId = searchParams.get('id') || '';
  const [parentId, setParentId] = useState('');
  const { t } = useTranslation();

  const form = useForm<FolderFormData>({
    resolver: zodResolver(folderSchema),
    defaultValues: {
      name: '',
      parent_id: folderId ? parseInt(folderId) : undefined,
      color: '#3b82f6'
    }
  });

  const queryClient = useQueryClient();

  const onSubmit = async (values: FolderFormData) => {
    try {
      const response = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <FolderPlus className="size-4" />
          <span>{t("storage_manager.new_folder")}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("storage_manager.create_folder_title")}</DialogTitle>
          <DialogDescription>
            {t("storage_manager.create_folder_desc")}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("storage_manager.folder_name")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("storage_manager.folder_name_placeholder")} {...field} />
                  </FormControl>
                  <FormDescription>
                    {t("storage_manager.folder_name_desc")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <ColorSelectField control={form.control} name="color" label={t("storage_manager.folder_color")} />

            <FormField
              control={form.control}
              name="parent_id"
              render={() => (
                <FormItem>
                  <FormLabel>{t("storage_manager.parent_folder")}</FormLabel>
                  <FormControl>
                    <FolderSelector
                      value={parentId}
                      onValueChange={(value) => {
                        form.setValue('parent_id', value ? parseInt(value) : undefined);
                        setParentId(value);
                      }}
                      placeholder={t("storage_manager.select_folder")}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter className="mt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                {t("storage_manager.cancel")}
              </Button>
              <Button type="submit">
                {t("storage_manager.create")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}