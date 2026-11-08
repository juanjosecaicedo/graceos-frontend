import { commercialUserContactInfoApi } from "../api-client/contact-information";

const CONTACT_FIELDS = ["address", "city", "state", "country", "zip_code", "phone", "phone2", "email"] as const;

export function extractContactFields(data: Record<string, unknown>) {
  const user: Record<string, unknown> = {};
  const contact: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if ((CONTACT_FIELDS as readonly string[]).includes(key)) {
      contact[key] = value;
    } else {
      user[key] = value;
    }
  }
  return { user, contact };
}

export async function saveContactInfo(
  commercialUserId: string | number,
  contact: Record<string, unknown>,
  contactId?: string | number,
) {
  if (!Object.values(contact).some(Boolean)) return;
  if (contactId) {
    await commercialUserContactInfoApi.patch(contactId, contact);
    return;
  }
  await commercialUserContactInfoApi.create({
    commercial_user_id: commercialUserId,
    address: String(contact.address || ""),
    city: String(contact.city || ""),
    state: String(contact.state || ""),
    country: String(contact.country || ""),
    zip_code: contact.zip_code ? String(contact.zip_code) : null,
    phone: String(contact.phone || ""),
    phone2: contact.phone2 ? String(contact.phone2) : null,
    email: String(contact.email || ""),
  });
}

