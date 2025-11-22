import { CrudApi } from "@/lib/api/CrudApi";

class Categories extends CrudApi<any, any, any, any, any> {
  constructor() {
    super('/api', '/categories');
  }
}

export const CategoriesApi = new Categories();