import { CrudApi } from "@/lib/api/CrudApi";
import {
  IncomeCategoryResource,
  IncomeCategoriesCollection,
  Filters,
  CreateData,
  UpdateData,
} from "../types";

class IncomeCategoriesClient extends CrudApi<
  { data: IncomeCategoryResource },
  IncomeCategoriesCollection,
  Filters,
  CreateData,
  UpdateData
> {
  constructor() {
    super("/api", "/income-categories");
  }
}

export const IncomeCategoriesApi = new IncomeCategoriesClient();
