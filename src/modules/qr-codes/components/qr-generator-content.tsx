"use client";

import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { QrCodeResource } from "@/modules/qr-codes/types";
import { useQrGeneratorState } from "../hooks/useQrGeneratorState";
import { QrConfigPanel } from "./qr-config-panel";
import { QrPreviewPanel } from "./qr-preview-panel";
import { SavedQrGrid } from "./saved-qr-grid";
import { SaveQrDialog } from "./save-qr-dialog";

export default function QrGeneratorContent() {
  const { t } = useTranslation();
  const state = useQrGeneratorState();

  const handleDownload = () => {
    if (!state.qr_code) return;
    const link = document.createElement("a");
    link.href = state.qr_code;
    link.download = `qr-${state.qr_type}-${Date.now()}.png`;
    link.click();
    toast.success(t("qr-codes.messages.downloaded"));
  };

  const handleCopy = async () => {
    if (!state.qr_code) return;
    try {
      const res = await fetch(state.qr_code);
      const blob = await res.blob();
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      toast.success(t("qr-codes.messages.copied"));
    } catch {
      navigator.clipboard.writeText(state.qr_code);
      toast.success(t("qr-codes.messages.copied"));
    }
  };

  const openSaveDialog = () => {
    if (!state.qr_code) return toast.error(t("qr-codes.messages.fill_required"));
    state.set_save_name("");
    state.set_editing_id(null);
    state.set_is_save_open(true);
  };

  const handleEdit = (qr: QrCodeResource) => {
    state.loadQr(qr);
    state.set_save_name(qr.attributes.name);
    state.set_editing_id(qr.id);
    state.set_is_save_open(true);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <QrConfigPanel {...state} />
        <QrPreviewPanel
          qr_code={state.qr_code}
          qr_type={state.qr_type}
          qr_settings={state.qr_settings}
          is_mutating={state.is_mutating}
          on_download={handleDownload}
          on_copy={handleCopy}
          on_save={openSaveDialog}
        />
      </div>

      <div className="flex flex-col gap-4 pt-4 border-t border-border/60">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-lg font-bold tracking-tight">{t("qr-codes.saved.title")}</h2>
          <p className="text-xs text-muted-foreground">
            {t("qr-codes.saved.count").replace("{count}", String(state.qr_codes.length))}
          </p>
        </div>
        <SavedQrGrid
          qr_codes={state.qr_codes}
          is_loading={state.is_list_loading}
          on_load={state.loadQr}
          on_edit={handleEdit}
          on_delete={(id) => state.destroy.mutateAsync(id)}
        />
      </div>

      <SaveQrDialog
        is_open={state.is_save_open}
        on_open_change={state.set_is_save_open}
        qr_image={state.qr_code}
        qr_type={state.qr_type}
        name={state.save_name}
        on_name_change={state.set_save_name}
        on_submit={state.handleSave}
        is_editing={Boolean(state.editing_id)}
        is_submitting={state.is_mutating}
      />
    </div>
  );
}
