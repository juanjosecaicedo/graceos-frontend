import { CrudApi } from "@/lib/api/CrudApi";
import { InventoryResource, InventoriesCollection, Filters, CreateData, UpdateData } from "../types";

class Inventories extends CrudApi<{ data: InventoryResource }, InventoriesCollection, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api/', 'inventory')
  }
}

export const inventoriesApi = new Inventories()
