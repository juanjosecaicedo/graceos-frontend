import { CrudApi } from "@/lib/api/CrudApi";
import {
  DonationResource,
  DonationsCollection,
  Filters,
  CreateData,
  UpdateData,
} from "../types/donations";

class Donations extends CrudApi<
  { data: DonationResource },
  DonationsCollection,
  Filters,
  CreateData,
  UpdateData
> {
  constructor() {
    super("/api", "/finances/donations");
  }
}

export const DonationsApi = new Donations();
