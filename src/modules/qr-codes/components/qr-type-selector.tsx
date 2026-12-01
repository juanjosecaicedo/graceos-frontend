"use client";

import { Label } from "@/components/ui/label";
import { cn } from "cn";
import { Globe, FileText, Mail, Phone, Wifi, User, Calendar } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  qr_type: string;
  on_select: (type: string) => void;
}

export function QrTypeSelector({ qr_type, on_select }: Props) {
  const { t } = useTranslation();

  const types = [
    { value: "url", label: t("qr-codes.types.url") || "Sitio Web", icon: Globe },
    { value: "text", label: t("qr-codes.types.text") || "Texto", icon: FileText },
    { value: "email", label: t("qr-codes.types.email") || "Email", icon: Mail },
    { value: "phone", label: t("qr-codes.types.phone") || "Teléfono", icon: Phone },
    { value: "wifi", label: t("qr-codes.types.wifi") || "WiFi", icon: Wifi },
    { value: "vcard", label: t("qr-codes.types.vcard") || "Contacto", icon: User },
    { value: "event", label: t("qr-codes.types.event") || "Evento", icon: Calendar },
  ];

  return (
    <div className="flex flex-col gap-2">
      <Label className="text-xs font-semibold text-muted-foreground">
        {t("qr-codes.type_label")}
      </Label>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {types.map((item) => {
          const Icon = item.icon;
          const isSelected = qr_type === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => on_select(item.value)}
              className={cn(
                "flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all text-left cursor-pointer",
                isSelected
                  ? "bg-primary/10 text-primary border-primary shadow-2xs"
                  : "bg-card text-muted-foreground border-border/70 hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

