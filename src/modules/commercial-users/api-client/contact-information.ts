import { CrudApi } from "@/lib/api/CrudApi";
import {
  CommercialUserContactAttributes,
  ContactInfoCreateData,
  ContactInfoUpdateData,
} from "@/modules/commercial-users/types/commercial-users";
import { ApiResource } from "@/types/Api";

type ContactInfoResponse = { data: ApiResource<CommercialUserContactAttributes> };

class CommercialUserContactInfoApiClass extends CrudApi<
  ContactInfoResponse,
  never,
  never,
  ContactInfoCreateData,
  ContactInfoUpdateData
> {
  constructor() {
    super("/api", "/commercial-user-contact-information");
  }
}

export const commercialUserContactInfoApi = new CommercialUserContactInfoApiClass();
