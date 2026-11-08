import { CommercialUserResource } from "../types/commercial-users";
import { CommercialUserFormData } from "../validations/commercial-users";

export function getCommercialUserFormValues(item: CommercialUserResource): CommercialUserFormData {
  const contact = item.attributes.contact_information?.data?.attributes;
  return {
    document_type: item.attributes.document_type as CommercialUserFormData["document_type"],
    document: item.attributes.document,
    name: item.attributes.name,
    commercial_name: item.attributes.commercial_name || "",
    person_type: item.attributes.person_type as CommercialUserFormData["person_type"],
    business_partner_type: item.attributes.business_partner_type as CommercialUserFormData["business_partner_type"],
    sector: item.attributes.sector as CommercialUserFormData["sector"],
    ciiu: item.attributes.ciiu || "",
    address: contact?.address || "",
    city: contact?.city || "",
    state: contact?.state || "",
    country: contact?.country || "",
    zip_code: contact?.zip_code || "",
    phone: contact?.phone || "",
    phone2: contact?.phone2 || "",
    email: contact?.email || "",
  };
}

