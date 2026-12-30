"use client";

import { useState } from "react";
import { ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import type { GatheringRef } from "../../types/gatherings";
import { ScanDialog } from "../scan/scan-dialog";

export function RosterSearch({ gatheringRef, value, onChange, canScan, openScanner }: {
  gatheringRef: GatheringRef;
  value: string;
  onChange: (value: string) => void;
  canScan: boolean;
  openScanner: boolean;
}) {
  const { t } = useTranslation();
  const [isScanning, setIsScanning] = useState(openScanner && canScan);

  return (
    <div className="flex gap-2">
      <Input
        type="search"
        aria-label={t("attendances.take.search")}
        placeholder={t("attendances.take.search")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 bg-card px-3.5 text-base md:text-base"
      />
      {canScan && (
        <>
          <Button variant="outline" className="size-12 shrink-0" aria-label={t("attendances.scan.open")} onClick={() => setIsScanning(true)}>
            <ScanLine aria-hidden="true" className="size-5" />
          </Button>
          <ScanDialog gatheringRef={gatheringRef} open={isScanning} onOpenChange={setIsScanning} />
        </>
      )}
    </div>
  );
}
