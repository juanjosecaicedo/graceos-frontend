import { CrudApi } from "@/lib/api/CrudApi";
import {
  DonationCategoryResource,
  DonationCategoriesCollection,
  Filters,
  CreateData,
  UpdateData,
} from "../types";

class DonationCategoriesClient extends CrudApi<
  { data: DonationCategoryResource },
  DonationCategoriesCollection,
  Filters,
  CreateData,
  UpdateData
> {
  constructor() {
    super("/api", "/finances/donations/categories");
  }
}

export const DonationCategoriesApi = new DonationCategoriesClient();
