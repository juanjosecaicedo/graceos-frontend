import { CrudApi } from "@/lib/api/CrudApi";
import {
  CreateServiceExceptionPayload,
  ServiceException,
  ServiceExceptionAttributes,
  ServiceExceptionFilters,
  ServiceExceptionsCollection,
  UpdateServiceExceptionPayload,
} from "../types";

export function normalizeServiceException(
  item: ServiceExceptionAttributes | ServiceException,
): ServiceExceptionAttributes & { id?: string | number } {
  if ("attributes" in item && item.attributes) {
    return {
      ...item.attributes,
      id: item.id ?? item.attributes.id,
    };
  }
  return item as ServiceExceptionAttributes & { id?: string | number };
}

class ServiceExceptions extends CrudApi<
  { data: ServiceException | ServiceException[] },
  ServiceExceptionsCollection,
  ServiceExceptionFilters,
  CreateServiceExceptionPayload,
  UpdateServiceExceptionPayload
> {
  constructor() {
    super("/api/", "service-exceptions");
  }
}

export const serviceExceptionsApi = new ServiceExceptions();
