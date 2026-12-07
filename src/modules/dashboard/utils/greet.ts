import type { MemberBirthdayAttributes } from "@/modules/members/types"

/** WhatsApp si hay teléfono, correo si no; `null` si no hay forma de contactar. */
export function greetHref(member: MemberBirthdayAttributes, message: string) {
  const text = encodeURIComponent(message)
  const phone = member.phone?.replace(/\D/g, "")
  if (phone) return `https://wa.me/${phone}?text=${text}`
  return member.email ? `mailto:${member.email}?body=${text}` : null
}
