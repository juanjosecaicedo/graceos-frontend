import {CrudApi} from "@/lib/api/CrudApi";

class CommercialUsers extends CrudApi<any, any, any, any, any> {
  constructor() {
    super('/api', '/commercial-users');
  }
}

export const CommercialUsersApi = new CommercialUsers();