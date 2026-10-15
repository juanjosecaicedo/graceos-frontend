import { CrudApi } from "@/lib/api/CrudApi";
import {
  ExpenseCategoryResource,
  ExpenseCategoriesCollection,
  Filters,
  CreateData,
  UpdateData,
} from "../types";

class ExpenseCategoriesClient extends CrudApi<
  { data: ExpenseCategoryResource },
  ExpenseCategoriesCollection,
  Filters,
  CreateData,
  UpdateData
> {
  constructor() {
    super("/api", "/expense-categories");
  }
}

export const ExpenseCategoriesApi = new ExpenseCategoriesClient();
