import {
  UrlData,
  EmailData,
  PhoneData,
  WifiData,
  VcardData,
  EventData,
} from "../types/qr-form-data";

interface GenerateParams {
  type: string;
  url: UrlData;
  email: EmailData;
  phone: PhoneData;
  wifi: WifiData;
  vcard: VcardData;
  event: EventData;
  text: string;
}

export function generateQrContent(p: GenerateParams): string {
  switch (p.type) {
    case "url":
      return p.url.url;
    case "email":
      return `mailto:${p.email.email}?subject=${encodeURIComponent(p.email.subject)}&body=${encodeURIComponent(p.email.body)}`;
    case "phone":
      return `tel:${p.phone.phone}`;
    case "wifi":
      return `WIFI:T:${p.wifi.security};S:${p.wifi.ssid};P:${p.wifi.password};H:${p.wifi.hidden ? "true" : "false"};;`;
    case "vcard":
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${p.vcard.first_name} ${p.vcard.last_name}`,
        `ORG:${p.vcard.organization}`,
        `TITLE:${p.vcard.title}`,
        `TEL:${p.vcard.phone}`,
        `EMAIL:${p.vcard.email}`,
        `URL:${p.vcard.website}`,
        `ADR:${p.vcard.address}`,
        "END:VCARD",
      ].join("\n");
    case "event": {
      const start = `${p.event.start_date}T${p.event.start_time}:00`;
      const end =
        p.event.end_date && p.event.end_time
          ? `${p.event.end_date}T${p.event.end_time}:00`
          : "";
      return [
        "BEGIN:VEVENT",
        `SUMMARY:${p.event.title}`,
        `DESCRIPTION:${p.event.description}`,
        `LOCATION:${p.event.location}`,
        `DTSTART:${start.replace(/[-:]/g, "")}`,
        ...(end ? [`DTEND:${end.replace(/[-:]/g, "")}`] : []),
        "END:VEVENT",
      ].join("\n");
    }
    default:
      return p.text;
  }
}

