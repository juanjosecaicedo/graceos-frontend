import { CrudApi } from "@/lib/api/CrudApi"
import {
  EmployeeResource,
  EmployeesCollection,
  EmployeeFilters,
  EmployeeCreateData,
  EmployeeUpdateData,
} from "@/modules/employees/types"

class EmployeesApiClass extends CrudApi<
  { message: string; employee: EmployeeResource },
  EmployeesCollection,
  EmployeeFilters,
  EmployeeCreateData,
  EmployeeUpdateData
> {
  constructor() {
    super("/api", "/employees")
  }

  async getById(id: string | number): Promise<EmployeeResource> {
    const res = await this.request<{ data: EmployeeResource }>(`${this.resourcePath}/${id}`)
    return res.data
  }
}

export const EmployeesApi = new EmployeesApiClass()
