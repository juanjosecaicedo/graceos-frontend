import { CrudApi } from "@/lib/api/CrudApi";
import {
  TaskTagCreateData,
  TaskTagFilters,
  TaskTagResource,
  TaskTagsCollection,
  TaskTagUpdateData,
} from "../types";

class TaskTagsApi extends CrudApi<
  TaskTagResource,
  TaskTagsCollection,
  TaskTagFilters,
  TaskTagCreateData,
  TaskTagUpdateData
> {
  constructor() {
    super('/api/', 'task-tags');
  }
}

export const taskTagsApi = new TaskTagsApi();
