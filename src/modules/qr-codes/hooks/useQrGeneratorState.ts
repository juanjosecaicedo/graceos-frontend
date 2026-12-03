import { useState, useMemo, useEffect, useCallback } from "react";
import { toast } from "@/lib/toast";
import { QrCodeResource, QRSettings, DEFAULT_QR_SETTINGS } from "@/modules/qr-codes/types";
import { useMyQrCodes } from "./useQrCodesQueries";
import { useQrCodesMutations } from "./useQrCodesMutations";
import { renderCustomQRCode } from "../utils/qrRenderer";
import { generateQrContent } from "../utils/generateQrContent";
import { useQrFormState } from "./useQrFormState";
import { useTranslation } from "@/context/i18n-context";

export function useQrGeneratorState() {
  const { t } = useTranslation();
  const form = useQrFormState();
  const [qr_code, set_qr_code] = useState("");
  const [qr_type, set_qr_type] = useState("url");
  const [qr_settings, set_qr_settings] = useState<QRSettings>(DEFAULT_QR_SETTINGS);
  const [is_save_open, set_is_save_open] = useState(false);
  const [save_name, set_save_name] = useState("");
  const [editing_id, set_editing_id] = useState<string | null>(null);

  const { data, isLoading: is_list_loading } = useMyQrCodes({}, { staleTime: 60 * 1000 });
  const qr_codes = useMemo(() => data?.data ?? [], [data]);
  const { create, update, destroy, isLoading: is_mutating } = useQrCodesMutations();

  const getContent = useCallback(() => generateQrContent({
    type: qr_type,
    url: form.url_data,
    email: form.email_data,
    phone: form.phone_data,
    wifi: form.wifi_data,
    vcard: form.vcard_data,
    event: form.event_data,
    text: form.qr_text,
  }), [qr_type, form]);

  const generateQrCode = async () => {
    const content = getContent();
    if (!content.trim()) return toast.error(t("qr-codes.messages.fill_required"));
    try {
      const url = await renderCustomQRCode(content, qr_settings);
      set_qr_code(url);
      toast.success(t("qr-codes.messages.generated"));
    } catch {
      toast.error(t("qr-codes.messages.generate_error"));
    }
  };

  useEffect(() => {
    if (qr_code) {
      const c = getContent();
      if (c.trim()) renderCustomQRCode(c, qr_settings).then(set_qr_code).catch(() => {});
    }
  }, [qr_settings, getContent, qr_code]);

  const handleSave = async () => {
    if (!save_name.trim()) return;
    const payload = { name: save_name, type: qr_type, content: getContent(), qr_code, settings: qr_settings };
    if (editing_id) await update.mutateAsync({ id: editing_id, ...payload });
    else await create.mutateAsync(payload);
    set_is_save_open(false);
  };

  const loadQr = (qr: QrCodeResource) => {
    const a = qr.attributes;
    set_qr_type(a.type);
    set_qr_code(a.qr_code ?? "");
    set_qr_settings(a.settings ?? DEFAULT_QR_SETTINGS);
    const c = a.content ?? "";
    if (a.type === "url") form.set_url_data({ url: c });
    else if (a.type === "phone") form.set_phone_data({ phone: c.replace("tel:", "") });
    else form.set_qr_text(c);
    toast.success(t("qr-codes.messages.loaded", { name: a.name }));
  };

  return {
    ...form,
    qr_code,
    qr_type,
    set_qr_type,
    qr_settings,
    set_qr_settings,
    is_save_open,
    set_is_save_open,
    save_name,
    set_save_name,
    editing_id,
    set_editing_id,
    qr_codes,
    is_list_loading,
    is_mutating,
    generateQrCode,
    handleSave,
    loadQr,
    destroy,
  };
}

