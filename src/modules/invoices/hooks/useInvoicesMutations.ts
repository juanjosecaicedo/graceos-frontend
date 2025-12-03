import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InvoicesApi } from "../api-client/invoices";
import { useToast } from "@/hooks/use-toast";
import { CreateData, UpdateData } from "../types/invoices";

export const useInvoicesMutations = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createInvoice = useMutation({
    mutationFn: (data: CreateData) => InvoicesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast({
        title: "Factura creada",
        description: "La factura ha sido creada exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la factura",
        variant: "destructive",
      });
    },
  });

  const updateInvoice = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateData }) =>
      InvoicesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast({
        title: "Factura actualizada",
        description: "La factura ha sido actualizada exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar la factura",
        variant: "destructive",
      });
    },
  });

  const deleteInvoice = useMutation({
    mutationFn: (id: number) => InvoicesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast({
        title: "Factura eliminada",
        description: "La factura ha sido eliminada exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar la factura",
        variant: "destructive",
      });
    },
  });

  const generateFromExpense = useMutation({
    mutationFn: (data: {
      expenseId: number;
      churchId?: number;
      applyRules?: boolean;
      sendImmediately?: boolean;
    }) => InvoicesApi.generateFromExpense(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast({
        title: "Factura generada",
        description: "La factura ha sido generada desde el gasto exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo generar la factura",
        variant: "destructive",
      });
    },
  });

  const sendToProvider = useMutation({
    mutationFn: ({ id, data }: {
      id: number;
      data: {
        provider?: 'dataico' | 'siigo';
        sendEmail?: boolean;
        emailAddresses?: string[];
      }
    }) => InvoicesApi.sendToProvider(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast({
        title: "Factura enviada",
        description: "La factura ha sido enviada al proveedor exitosamente",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo enviar la factura",
        variant: "destructive",
      });
    },
  });

  return {
    createInvoice,
    updateInvoice,
    deleteInvoice,
    generateFromExpense,
    sendToProvider,
  };
};
