import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { siigoCustomersApi } from "../api-client/siigo-customers";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useSiigoCustomers = (page = 1, pageSize = 20) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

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
      toast.success(t("commercial_users.siigo.created_success"), {
        position: "top-right",
      });
      queryClient.invalidateQueries({ queryKey: ["siigo-customers"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || t("commercial_users.siigo.create_error"), {
        position: "top-right",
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
