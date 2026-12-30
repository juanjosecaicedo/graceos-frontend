"use client";

import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTranslation } from "@/context/i18n-context";
import { useRosterMutations } from "../../hooks/useRosterMutations";
import type { GatheringRef } from "../../types/gatherings";
import { ScanCamera } from "./scan-camera";
import { ScanCodeForm } from "./scan-code-form";
import { ScanResults, type ScanResult } from "./scan-results";

const KEPT = 4;

/** Each card is saved when it is read, one after another. */
export function ScanDialog({ gatheringRef, open, onOpenChange }: {
  gatheringRef: GatheringRef;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const { scan } = useRosterMutations(gatheringRef);
  const [results, setResults] = useState<ScanResult[]>([]);
  const isBusy = useRef(false);
  const lastToken = useRef("");

  const handleOpenChange = (next: boolean) => {
    setResults([]);
    lastToken.current = "";
    onOpenChange(next);
  };

  const handleToken = async (token: string) => {
    // La cámara lee el mismo carnet muchas veces por segundo.
    if (isBusy.current || token === lastToken.current) return;
    isBusy.current = true;
    lastToken.current = token;
    const add = (result: Omit<ScanResult, "id">) =>
      setResults((current) => [{ ...result, id: (current[0]?.id ?? 0) + 1 }, ...current].slice(0, KEPT));
    try {
      const { data } = await scan.mutateAsync({ qr_token: token, ...gatheringRef });
      const member = data.attributes.member?.data;
      add({ ok: true, text: member ? `${member.first_name} ${member.last_name}` : t("attendances.scan.registered") });
    } catch (error) {
      add({ ok: false, text: error instanceof Error ? error.message : t("attendances.scan.error") });
      // Lo que rechazó la API no cambia al repetir; una falla de conexión, sí.
      const { status } = error as { status?: number };
      if (!status || status >= 500) setTimeout(() => { lastToken.current = ""; }, 3000);
    } finally {
      isBusy.current = false;
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[92svh] gap-4 overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("attendances.scan.title")}</DialogTitle>
          <DialogDescription>{t("attendances.scan.description")}</DialogDescription>
        </DialogHeader>
        <ScanCamera onToken={handleToken} />
        <ScanResults results={results} isSaving={scan.isPending} />
        <ScanCodeForm onToken={(token) => { lastToken.current = ""; return handleToken(token); }} />
      </DialogContent>
    </Dialog>
  );
}
