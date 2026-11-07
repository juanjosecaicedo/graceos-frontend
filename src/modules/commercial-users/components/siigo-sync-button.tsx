"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CloudUpload, CheckCircle2, AlertCircle } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useSiigoCustomers } from "../hooks/useSiigoCustomers";
import { CommercialUserResource } from "../types/commercial-users";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function SiigoSyncButton({ user }: { user: CommercialUserResource }) {
  const { t } = useTranslation();
  const { createInSiigo } = useSiigoCustomers();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const { name, person_type, business_partner_type, document_type, document, commercial_name } =
        user.attributes;
      const contact = user.attributes.contact_information?.data?.attributes;

      const nameParts = name.split(" ");
      const firstName = nameParts[0] || name;
      const lastName = nameParts.slice(1).join(" ") || firstName;

      const personType =
        person_type === "Natural person" || person_type === "Persona natural"
          ? "Person"
          : "Company";
      const type =
        business_partner_type === "Client" ||
        business_partner_type === "Supplier and Client" ||
        business_partner_type === "Cliente"
          ? "Customer"
          : "Supplier";

      const idTypeMap: Record<string, string> = {
        NIT: "31",
        CC: "13",
        "Cédula de ciudadanía": "13",
        CE: "22",
        "Cédula de extranjería": "22",
        PA: "41",
        Pasaporte: "41",
        Otro: "13",
      };
      const resolvedIdType = /^\d+$/.test(document_type)
        ? document_type
        : idTypeMap[document_type] || "13";

      const siigoRequest = {
        type,
        person_type: personType,
        id_type: resolvedIdType,
        identification: document,
        name: personType === "Person" ? [firstName, lastName] : [name],
        commercial_name: commercial_name || name,
        address: {
          address: contact?.address || "Calle 1 # 1-1",
          city: {
            country_code: "Co",
            state_code: "11",
            city_code: "11001",
          },
        },
        phones: [{ number: contact?.phone || "0000000" }],
        contacts: [
          {
            first_name: firstName,
            last_name: lastName,
            email: contact?.email || "sin@correo.com",
          },
        ],
      };

      await createInSiigo.mutateAsync(siigoRequest);
    } finally {
      setIsSyncing(false);
    }
  };

  const tooltipText = createInSiigo.isSuccess
    ? t("commercial_users.siigo.synced")
    : t("commercial_users.siigo.sync_with_siigo");

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSync}
            disabled={isSyncing || createInSiigo.isPending}
            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            aria-label={tooltipText}
          >
            {createInSiigo.isSuccess ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : createInSiigo.isError ? (
              <AlertCircle className="h-4 w-4 text-red-500" aria-hidden="true" />
            ) : (
              <CloudUpload className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{tooltipText}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
