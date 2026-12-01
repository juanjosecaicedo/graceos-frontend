"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CloudUpload, CheckCircle2, AlertCircle } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useSiigoCustomers } from "../hooks/useSiigoCustomers";
import { CommercialUserResource } from "../types/commercial-users";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { buildSiigoCustomerRequest } from "./siigo-sync-helpers";

export function SiigoSyncButton({ user }: { user: CommercialUserResource }) {
  const { t } = useTranslation();
  const { createInSiigo } = useSiigoCustomers();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const request = buildSiigoCustomerRequest(user);
      await createInSiigo.mutateAsync(request);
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
