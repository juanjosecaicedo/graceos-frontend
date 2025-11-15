import {CrudApi} from "@/lib/api/CrudApi";
import {CreateData, DataResponse, Filters, Root, UpdateData} from "@/modules/commercial-users/types/commercial-users";

class CommercialUsers extends CrudApi<DataResponse, Root, Filters, CreateData, UpdateData> {
  constructor() {
    super('/api', '/commercial-users');
  }
}

export const commercialUsersApi = new CommercialUsers();