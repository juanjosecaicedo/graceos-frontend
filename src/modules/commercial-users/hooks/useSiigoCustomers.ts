import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { siigoCustomersApi } from "../api-client/siigo-customers";
import { useToast } from "@/hooks/use-toast";

export const useSiigoCustomers = (page = 1, pageSize = 20) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const customersQuery = useQuery({
    queryKey: ["siigo-customers", page, pageSize],
    queryFn: () => siigoCustomersApi.getCustomers(page, pageSize),
    enabled: true,
  });

  const identificationsQuery = useQuery({
    queryKey: ["siigo-identifications"],
    queryFn: () => siigoCustomersApi.getIdentifications(),
  });

  const createInSiigo = useMutation({
    mutationFn: (data: Record<string, unknown>) => siigoCustomersApi.createCustomer(data),
    onSuccess: () => {
      toast({
        title: "Éxito",
        description: "Cliente creado en Siigo correctamente",
      });
      queryClient.invalidateQueries({ queryKey: ["siigo-customers"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear el cliente en Siigo",
        variant: "destructive",
      });
    },
  });

  return {
    customers: customersQuery.data,
    isLoading: customersQuery.isLoading,
    isError: customersQuery.isError,
    identifications: identificationsQuery.data,
    isLoadingIdentifications: identificationsQuery.isLoading,
    createInSiigo,
    refetch: customersQuery.refetch,
  };
};
