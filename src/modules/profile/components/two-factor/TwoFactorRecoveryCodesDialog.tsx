"use client";

import { AlertTriangle, Check, Copy, Download, KeyRound } from "lucide-react";
import { toast } from "@/lib/toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  recoveryCodes: string[] | null;
  onClose: () => void;
  onDownload: () => void;
}

export function TwoFactorRecoveryCodesDialog({ isOpen, onOpenChange, recoveryCodes, onClose, onDownload }: Props) {
  const { t } = useTranslation();
  const codesClipboard = useCopyToClipboard({
    onCopy: () => toast.success(t("two_factor.recovery_dialog.copied_all"), { position: "top-right" }),
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { onOpenChange(open); if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="size-5 text-primary" />
            {t("two_factor.recovery_dialog.title")}
          </DialogTitle>
          <DialogDescription>{t("two_factor.recovery_dialog.description")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <Alert>
            <AlertTriangle className="size-4" />
            <AlertDescription className="text-xs">{t("two_factor.recovery_dialog.warning")}</AlertDescription>
          </Alert>
          {recoveryCodes && (
            <div className="grid grid-cols-1 gap-2 rounded-xl border bg-muted/40 p-4 sm:grid-cols-2">
              {recoveryCodes.map((code) => (
                <div key={code} className="rounded-md border border-border/60 bg-background px-3 py-2 text-center font-mono text-xs font-semibold tracking-wider select-all">
                  {code}
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => recoveryCodes && codesClipboard.copyToClipboard(recoveryCodes.join("\n"))}
            >
              {codesClipboard.isCopied ? <Check className="mr-1.5 size-4 text-emerald-600" /> : <Copy className="mr-1.5 size-4" />}
              {t("two_factor.recovery_dialog.copy_all")}
            </Button>
            <Button type="button" variant="outline" size="sm" className="flex-1" onClick={onDownload}>
              <Download className="mr-1.5 size-4" />
              {t("two_factor.recovery_dialog.download")}
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" onClick={onClose}>{t("two_factor.recovery_dialog.done")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
