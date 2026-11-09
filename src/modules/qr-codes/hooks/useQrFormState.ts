import { useState } from "react";
import {
  UrlData,
  EmailData,
  PhoneData,
  WifiData,
  VcardData,
  EventData,
} from "../types/qr-form-data";

export function useQrFormState() {
  const [qr_text, set_qr_text] = useState("");
  const [url_data, set_url_data] = useState<UrlData>({ url: "" });
  const [email_data, set_email_data] = useState<EmailData>({ email: "", subject: "", body: "" });
  const [phone_data, set_phone_data] = useState<PhoneData>({ phone: "" });
  const [wifi_data, set_wifi_data] = useState<WifiData>({
    ssid: "",
    password: "",
    security: "WPA",
    hidden: false,
  });
  const [vcard_data, set_vcard_data] = useState<VcardData>({
    first_name: "",
    last_name: "",
    organization: "",
    title: "",
    phone: "",
    email: "",
    website: "",
    address: "",
  });
  const [event_data, set_event_data] = useState<EventData>({
    title: "",
    description: "",
    location: "",
    start_date: "",
    end_date: "",
    start_time: "",
    end_time: "",
  });

  return {
    qr_text,
    set_qr_text,
    url_data,
    set_url_data,
    email_data,
    set_email_data,
    phone_data,
    set_phone_data,
    wifi_data,
    set_wifi_data,
    vcard_data,
    set_vcard_data,
    event_data,
    set_event_data,
  };
}

