import { useState } from "react";
import { useInventory } from "./useInventoriesQueries";
import { useTranslation } from "@/context/i18n-context";
import { InventoryMaintenanceResource } from "../types";

export function useInventoryDetailState(inventoryId: string | number) {
  const { t, locale } = useTranslation();
  const { data: response, isLoading } = useInventory(inventoryId);

  const [formSheetOpen, setFormSheetOpen] = useState(false);
  const [maintenanceToEdit, setMaintenanceToEdit] = useState<InventoryMaintenanceResource | null>(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("maintenances");

  const inventory = response?.data;
  const attr = inventory?.attributes;

  const acquisitionValue = Number(attr?.acquisition_value || 0);
  const totalExpenses = Number(attr?.total_maintenance_expenses || 0);
  const tco = acquisitionValue + totalExpenses;
  const expenseRatio = acquisitionValue > 0 ? (totalExpenses / acquisitionValue) * 100 : 0;
  const maintenancesCount = attr?.maintenances_count || 0;
  const tasksCount = attr?.tasks_count || 0;

  const handleOpenCreateMaintenance = () => {
    setMaintenanceToEdit(null);
    setFormSheetOpen(true);
  };

  const handleOpenEditMaintenance = (m: InventoryMaintenanceResource) => {
    setMaintenanceToEdit(m);
    setFormSheetOpen(true);
  };

  return {
    t, locale, isLoading, inventory, attr,
    formSheetOpen, setFormSheetOpen,
    maintenanceToEdit, qrDialogOpen, setQrDialogOpen,
    activeTab, setActiveTab,
    acquisitionValue, totalExpenses, tco, expenseRatio,
    maintenancesCount, tasksCount,
    handleOpenCreateMaintenance, handleOpenEditMaintenance,
  };
}

