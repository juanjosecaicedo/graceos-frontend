"use client";

import { useState } from "react";
import { useInventoryMaintenances } from "./useInventoryMaintenancesQueries";
import { useInventoryMaintenancesMutations } from "./useInventoryMaintenancesMutations";
import { InventoryMaintenanceResource, MaintenanceFilters } from "../types";

export function useMaintenanceTabState(inventoryId: string | number) {
  const [filters, setFilters] = useState<MaintenanceFilters>({
    search: "",
    type: "all",
    status: "all",
  });

  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [activeEvidence, setActiveEvidence] = useState<{
    url: string | null;
    fileName: string | null;
    title: string;
  }>({ url: null, fileName: null, title: "" });
  const [maintenanceToDelete, setMaintenanceToDelete] = useState<
    string | number | null
  >(null);

  const { data: response, isLoading } = useInventoryMaintenances(inventoryId, {
    search: filters.search || undefined,
    type: filters.type !== "all" ? filters.type : undefined,
    status: filters.status !== "all" ? filters.status : undefined,
  });

  const { deleteMaintenance } = useInventoryMaintenancesMutations(inventoryId);

  const handleOpenEvidence = (maintenance: InventoryMaintenanceResource) => {
    const attr = maintenance.attributes;
    setActiveEvidence({
      url: attr.evidence_url,
      fileName: attr.evidence_file_name,
      title: attr.title,
    });
    setEvidenceModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (maintenanceToDelete !== null) {
      deleteMaintenance.mutate(maintenanceToDelete);
      setMaintenanceToDelete(null);
    }
  };

  return {
    filters,
    setFilters,
    maintenances: response?.data || [],
    isLoading,
    evidenceModalOpen,
    setEvidenceModalOpen,
    activeEvidence,
    maintenanceToDelete,
    setMaintenanceToDelete,
    handleOpenEvidence,
    handleConfirmDelete,
  };
}

