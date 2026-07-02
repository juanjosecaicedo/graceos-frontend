import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { InvoiceRulesApi, CreateRuleData } from "../api-client/invoiceRules";
import { useToast } from "@/hooks/use-toast";

export const useInvoiceRulesQueries = (churchId?: number) => {
  const rules = useQuery({
    queryKey: ["invoice-rules", churchId],
    queryFn: () => InvoiceRulesApi.getAll(churchId),
  });

  return { rules };
};

export const useInvoiceRulesMutations = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createRule = useMutation({
    mutationFn: (data: CreateRuleData) => InvoiceRulesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-rules"] });
      toast({
        title: "Regla creada",
        description: "La regla ha sido creada exitosamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la regla",
        variant: "destructive",
      });
    },
  });

  const updateRule = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CreateRuleData> }) =>
      InvoiceRulesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-rules"] });
      toast({
        title: "Regla actualizada",
        description: "La regla ha sido actualizada exitosamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar la regla",
        variant: "destructive",
      });
    },
  });

  const deleteRule = useMutation({
    mutationFn: (id: number) => InvoiceRulesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-rules"] });
      toast({
        title: "Regla eliminada",
        description: "La regla ha sido eliminada exitosamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar la regla",
        variant: "destructive",
      });
    },
  });

  const toggleRule = useMutation({
    mutationFn: (id: number) => InvoiceRulesApi.toggle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoice-rules"] });
      toast({
        title: "Regla actualizada",
        description: "El estado de la regla ha sido actualizado",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar la regla",
        variant: "destructive",
      });
    },
  });

  return {
    createRule,
    updateRule,
    deleteRule,
    toggleRule,
  };
};
