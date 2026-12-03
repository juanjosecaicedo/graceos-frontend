import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { donationCertificatesApi } from "../api-client/donation-certificates";
import {
  DonationCertificateFilters,
  DonationCertificateResource,
  GenerateDonationCertificateData,
  donationCertificateKeys,
} from "../types";

export const useDonationCertificates = (
  filters: DonationCertificateFilters = {}
) => {
  return useQuery({
    queryKey: donationCertificateKeys.list(filters),
    queryFn: () => donationCertificatesApi.index(filters),
    staleTime: 1000 * 60 * 2,
  });
};

export const useGenerateDonationCertificate = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<
    { data: DonationCertificateResource; message?: string },
    ApiError,
    GenerateDonationCertificateData
  >({
    mutationFn: (data) => donationCertificatesApi.generate(data),
    onError: (err) => {
      toast.error(t("donation_certificates.messages.generate_error"), {
        description: err.message,
      });
    },
    onSuccess: (res) => {
      toast.success(
        res.message || t("donation_certificates.messages.generate_success")
      );
      queryClient.invalidateQueries({ queryKey: donationCertificateKeys.lists() });
    },
  });
};
