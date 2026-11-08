"use client";

import React, { forwardRef } from "react";
import { Tag } from "lucide-react";
import { InventoryAttributes } from "../types";

interface Props {
  churchName: string;
  attributes: InventoryAttributes;
  qrDataUrl: string;
  t: (key: string, values?: Record<string, string | number>) => string;
}

export const InventoryQrPrintTag = forwardRef<HTMLDivElement, Props>(
  function InventoryQrPrintTag({ churchName, attributes, qrDataUrl, t }, ref) {
    return (
      <div
        ref={ref}
        className="w-72 bg-white text-zinc-900 border-2 border-dashed border-zinc-300 rounded-xl p-4 shadow-sm flex flex-col items-center text-center space-y-2 select-none"
      >
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
          <Tag className="size-3 text-primary" aria-hidden="true" />
          <span>{churchName}</span>
        </div>

        <div className="bg-white p-2 rounded-lg border border-zinc-200">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={t("inventories.qr_dialog.qr_alt", { name: attributes.name, code: attributes.code })}
              className="size-44 object-contain"
            />
          ) : (
            <div className="size-44 flex items-center justify-center text-xs text-zinc-400" role="status" aria-live="polite">
              {t("inventories.qr_dialog.generating")}
            </div>
          )}
        </div>

        <div className="space-y-0.5">
          <p className="font-mono text-sm font-bold tracking-tight text-zinc-900">{attributes.code}</p>
          <p className="text-xs font-semibold text-zinc-800 line-clamp-1 max-w-[240px]">{attributes.name}</p>
          <p className="text-[11px] text-zinc-500">{attributes.location}</p>
        </div>

        <div className="pt-1 text-[9px] text-zinc-400 font-mono">
          {t("inventories.qr_dialog.scan_hint")}
        </div>
      </div>
    );
  }
);

