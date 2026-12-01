"use client";

import { useQrGeneratorState } from "../../hooks/useQrGeneratorState";
import { QrUrlForm } from "./qr-url-form";
import { QrEmailForm } from "./qr-email-form";
import { QrPhoneForm } from "./qr-phone-form";
import { QrWifiForm } from "./qr-wifi-form";
import { QrVcardForm } from "./qr-vcard-form";
import { QrEventForm } from "./qr-event-form";
import { QrTextForm } from "./qr-text-form";

type StateProps = ReturnType<typeof useQrGeneratorState>;

export function QrFormDispatcher({
  qr_type,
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
  qr_text,
  set_qr_text,
}: Pick<
  StateProps,
  | "qr_type"
  | "url_data"
  | "set_url_data"
  | "email_data"
  | "set_email_data"
  | "phone_data"
  | "set_phone_data"
  | "wifi_data"
  | "set_wifi_data"
  | "vcard_data"
  | "set_vcard_data"
  | "event_data"
  | "set_event_data"
  | "qr_text"
  | "set_qr_text"
>) {
  switch (qr_type) {
    case "url":
      return <QrUrlForm data={url_data} onChange={set_url_data} />;
    case "email":
      return <QrEmailForm data={email_data} onChange={set_email_data} />;
    case "phone":
      return <QrPhoneForm data={phone_data} onChange={set_phone_data} />;
    case "wifi":
      return <QrWifiForm data={wifi_data} onChange={set_wifi_data} />;
    case "vcard":
      return <QrVcardForm data={vcard_data} onChange={set_vcard_data} />;
    case "event":
      return <QrEventForm data={event_data} onChange={set_event_data} />;
    default:
      return <QrTextForm text={qr_text} onChange={set_qr_text} />;
  }
}

