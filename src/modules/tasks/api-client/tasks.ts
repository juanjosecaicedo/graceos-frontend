import { CrudApi } from "@/lib/api/CrudApi";
import {
  TaskCreateData,
  TaskFilters,
  TaskReorderData,
  TaskResource,
  TasksCollection,
  TaskUpdateData,
} from "../types";

class TasksApi extends CrudApi<
  TaskResource,
  TasksCollection,
  TaskFilters,
  TaskCreateData,
  TaskUpdateData
> {
  constructor() {
    super('/api/', 'tasks');
  }

  async reorder(id: string | number, data: TaskReorderData): Promise<TaskResource> {
    return await this.request<TaskResource>(`${this.resourcePath}/${id}/reorder`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }
}

export const tasksApi = new TasksApi();
