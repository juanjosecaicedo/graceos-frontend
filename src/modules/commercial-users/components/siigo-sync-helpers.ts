import { CommercialUserResource } from "../types/commercial-users";

const ID_TYPE_MAP: Record<string, string> = {
  NIT: "31",
  CC: "13",
  "Cédula de ciudadanía": "13",
  CE: "22",
  "Cédula de extranjería": "22",
  PA: "41",
  Pasaporte: "41",
  Otro: "13",
};

export function buildSiigoCustomerRequest(user: CommercialUserResource) {
  const { name, person_type, business_partner_type, document_type, document, commercial_name } = user.attributes;
  const contact = user.attributes.contact_information?.data?.attributes;

  const nameParts = name.split(" ");
  const firstName = nameParts[0] || name;
  const lastName = nameParts.slice(1).join(" ") || firstName;

  const personType = person_type === "Natural person" || person_type === "Persona natural" ? "Person" : "Company";
  const type =
    business_partner_type === "Client" || business_partner_type === "Supplier and Client" || business_partner_type === "Cliente"
      ? "Customer"
      : "Supplier";

  const resolvedIdType = /^\d+$/.test(document_type) ? document_type : ID_TYPE_MAP[document_type] || "13";

  return {
    type,
    person_type: personType,
    id_type: resolvedIdType,
    identification: document,
    name: personType === "Person" ? [firstName, lastName] : [name],
    commercial_name: commercial_name || name,
    address: {
      address: contact?.address || "Calle 1 # 1-1",
      city: { country_code: "Co", state_code: "11", city_code: "11001" },
    },
    phones: [{ number: contact?.phone || "0000000" }],
    contacts: [{ first_name: firstName, last_name: lastName, email: contact?.email || "sin@correo.com" }],
  };
}

