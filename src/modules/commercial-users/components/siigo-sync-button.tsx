import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CloudUpload, CheckCircle2, AlertCircle } from "lucide-react";
import { useSiigoCustomers } from "../hooks/useSiigoCustomers";
import { CommercialUser } from "../types/commercial-users";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function SiigoSyncButton({ user }: { user: CommercialUser }) {
  const { createInSiigo } = useSiigoCustomers();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      // Map local user to Siigo format
      const nameParts = user.name.split(" ");
      const firstName = nameParts[0] || user.name;
      const lastName = nameParts.slice(1).join(" ") || firstName;

      const personType = user.personType === "Persona natural" ? "Person" : "Company";
      const type = user.businessPartnerType === "Cliente" ? "Customer" : "Supplier";

      // Map document types to Siigo id_type codes
      const idTypeMap: Record<string, string> = {
        "NIT": "31",
        "Cédula de ciudadanía": "13",
        "Cédula de extranjería": "22",
        "Pasaporte": "41",
        "Otro": "13" // Fallback to CC
      };

      const siigoRequest = {
        type: type,
        person_type: personType,
        id_type: idTypeMap[user.documentType] || "13",
        identification: user.document,
        name: personType === "Person" ? [firstName, lastName] : [user.name],
        commercial_name: user.commercialName || user.name,
        address: {
          address: user.address || "Calle 1 # 1-1",
          city: {
            country_code: "Co",
            state_code: "11", // Bogota default
            city_code: "11001", // Bogota default
          },
        },
        phones: [
          {
            number: user.phone || "0000000",
          },
        ],
        contacts: [
          {
            first_name: firstName,
            last_name: lastName,
            email: user.email || "sin@correo.com",
          },
        ],
      };

      await createInSiigo.mutateAsync(siigoRequest);
    } finally {
      setIsSyncing(false);
    }
  };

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
          >
            {createInSiigo.isSuccess ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : createInSiigo.isError ? (
              <AlertCircle className="h-4 w-4 text-red-500" />
            ) : (
              <CloudUpload className="h-4 w-4" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{createInSiigo.isSuccess ? "Sincronizado" : "Sincronizar con Siigo"}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
