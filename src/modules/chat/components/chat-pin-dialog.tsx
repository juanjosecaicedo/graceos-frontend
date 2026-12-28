"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useTranslation } from "@/context/i18n-context";
import { usePinMessage } from "../hooks/usePins";
import type { PinDuration } from "../types/poll";

interface Props {
  conversationId: number;
  messageId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DURATIONS: PinDuration[] = ["24h", "7d", "30d"];

/** Fijar un mensaje: por cuánto tiempo queda arriba del chat. */
export function ChatPinDialog({ conversationId, messageId, open, onOpenChange }: Props) {
  const { t } = useTranslation();
  const [duration, setDuration] = useState<PinDuration>("7d");
  const pin = usePinMessage(conversationId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("chat.pin.dialog_title")}</DialogTitle>
          <DialogDescription>{t("chat.pin.dialog_help")}</DialogDescription>
        </DialogHeader>
        <RadioGroup value={duration} onValueChange={(v) => setDuration(v as PinDuration)} aria-label={t("chat.pin.how_long")}>
          {DURATIONS.map((d) => (
            <Label key={d} htmlFor={`pin-${d}`} className="flex min-h-11 cursor-pointer items-center gap-3 font-normal">
              <RadioGroupItem id={`pin-${d}`} value={d} />
              {t(`chat.pin.duration.${d}`)}
            </Label>
          ))}
        </RadioGroup>
        <p className="text-xs text-muted-foreground">{t("chat.pin.limit")}</p>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("common.cancel")}</Button>
          <Button type="button" disabled={pin.isPending}
            onClick={() => pin.mutate({ messageId, duration }, { onSuccess: () => onOpenChange(false) })}>
            {t("chat.pin.action")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
