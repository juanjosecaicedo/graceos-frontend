"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { PhoneInput } from "@/components/ui/phone-input";
import { toast } from "sonner";
import {
  Download,
  Copy,
  QrCode,
  Wifi,
  Mail,
  Phone,
  Calendar,
  User,
  Globe,
  FileText,
  Save,
  Sliders,
  Palette,
} from "lucide-react";
import {
  QrCodeResource,
  QRSettings,
  DEFAULT_QR_SETTINGS,
} from "@/modules/qr-codes/types";
import { useMyQrCodes } from "../hooks/useQrCodesQueries";
import { useQrCodesMutations } from "../hooks/useQrCodesMutations";
import { SaveQrDialog } from "./save-qr-dialog";
import { SavedQrGrid } from "./saved-qr-grid";
import { renderCustomQRCode } from "../utils/qrRenderer";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";

export default function QrGeneratorContent() {
  const { t } = useTranslation();

  const [qr_text, set_qr_text] = useState("");
  const [qr_code, set_qr_code] = useState("");
  const [qr_type, set_qr_type] = useState("url");
  const [qr_settings, set_qr_settings] =
    useState<QRSettings>(DEFAULT_QR_SETTINGS);

  // Save dialog state
  const [is_save_open, set_is_save_open] = useState(false);
  const [save_name, set_save_name] = useState("");
  const [editing_id, set_editing_id] = useState<string | null>(null);

  // Form data states
  const [url_data, set_url_data] = useState({ url: "" });
  const [email_data, set_email_data] = useState({
    email: "",
    subject: "",
    body: "",
  });
  const [phone_data, set_phone_data] = useState({ phone: "" });
  const [wifi_data, set_wifi_data] = useState({
    ssid: "",
    password: "",
    security: "WPA",
    hidden: false,
  });
  const [vcard_data, set_vcard_data] = useState({
    first_name: "",
    last_name: "",
    organization: "",
    title: "",
    phone: "",
    email: "",
    website: "",
    address: "",
  });
  const [event_data, set_event_data] = useState({
    title: "",
    description: "",
    location: "",
    start_date: "",
    end_date: "",
    start_time: "",
    end_time: "",
  });

  const { data, isLoading: is_list_loading } = useMyQrCodes(
    {},
    { staleTime: 60 * 1000 },
  );
  const qr_codes = useMemo(() => data?.data ?? [], [data]);

  const {
    create,
    update,
    destroy,
    isLoading: is_mutating,
  } = useQrCodesMutations();

  const qr_types_list = [
    {
      value: "url",
      label: t("qr-codes.types.url") || "Sitio Web",
      icon: Globe,
    },
    {
      value: "text",
      label: t("qr-codes.types.text") || "Texto",
      icon: FileText,
    },
    { value: "email", label: t("qr-codes.types.email") || "Email", icon: Mail },
    {
      value: "phone",
      label: t("qr-codes.types.phone") || "Teléfono",
      icon: Phone,
    },
    { value: "wifi", label: t("qr-codes.types.wifi") || "WiFi", icon: Wifi },
    {
      value: "vcard",
      label: t("qr-codes.types.vcard") || "Contacto",
      icon: User,
    },
    {
      value: "event",
      label: t("qr-codes.types.event") || "Evento",
      icon: Calendar,
    },
  ];

  const color_presets = [
    { name: t("qr-codes.presets.classic"), fg: "#000000", bg: "#FFFFFF" },
    { name: t("qr-codes.presets.church_blue"), fg: "#1E40AF", bg: "#FFFFFF" },
    { name: t("qr-codes.presets.emerald"), fg: "#047857", bg: "#FFFFFF" },
    { name: t("qr-codes.presets.purple"), fg: "#6D28D9", bg: "#FFFFFF" },
    { name: t("qr-codes.presets.dark"), fg: "#F3F4F6", bg: "#111827" },
  ];

  const generate_content = (): string => {
    switch (qr_type) {
      case "url":
        return url_data.url;
      case "email":
        return `mailto:${email_data.email}?subject=${encodeURIComponent(email_data.subject)}&body=${encodeURIComponent(email_data.body)}`;
      case "phone":
        return `tel:${phone_data.phone}`;
      case "wifi":
        return `WIFI:T:${wifi_data.security};S:${wifi_data.ssid};P:${wifi_data.password};H:${wifi_data.hidden ? "true" : "false"};;`;
      case "vcard":
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${vcard_data.first_name} ${vcard_data.last_name}\nORG:${vcard_data.organization}\nTITLE:${vcard_data.title}\nTEL:${vcard_data.phone}\nEMAIL:${vcard_data.email}\nURL:${vcard_data.website}\nADR:${vcard_data.address}\nEND:VCARD`;
      case "event": {
        const start = `${event_data.start_date}T${event_data.start_time}:00`;
        const end =
          event_data.end_date && event_data.end_time
            ? `${event_data.end_date}T${event_data.end_time}:00`
            : "";
        return `BEGIN:VEVENT\nSUMMARY:${event_data.title}\nDESCRIPTION:${event_data.description}\nLOCATION:${event_data.location}\nDTSTART:${start.replace(/[-:]/g, "")}\n${end ? `DTEND:${end.replace(/[-:]/g, "")}\n` : ""}END:VEVENT`;
      }
      default:
        return qr_text;
    }
  };

  const generate_qr_code = async () => {
    const content = generate_content();
    if (!content.trim()) {
      toast.error(
        t("qr-codes.messages.fill_required") ||
          "Por favor, completa la información requerida",
      );
      return;
    }
    try {
      const data_url = await renderCustomQRCode(content, qr_settings);
      set_qr_code(data_url);
      toast.success(
        t("qr-codes.messages.generated") || "Código QR generado con éxito",
      );
    } catch {
      toast.error(
        t("qr-codes.messages.generate_error") ||
          "Error al generar el código QR",
      );
    }
  };

  useEffect(() => {
    if (qr_code) {
      const content = generate_content();
      if (content.trim()) {
        renderCustomQRCode(content, qr_settings)
          .then((url) => set_qr_code(url))
          .catch(() => {});
      }
    }
  }, [qr_settings]);

  const open_save_dialog = () => {
    if (!qr_code) {
      toast.error(
        t("qr-codes.messages.fill_required") || "Genera un código QR primero",
      );
      return;
    }
    set_save_name("");
    set_editing_id(null);
    set_is_save_open(true);
  };

  const handle_save = async () => {
    if (!save_name.trim()) return;
    const payload = {
      name: save_name,
      type: qr_type,
      content: generate_content(),
      qr_code: qr_code,
      settings: qr_settings,
    };
    if (editing_id) {
      await update.mutateAsync({ id: editing_id, ...payload });
    } else {
      await create.mutateAsync(payload);
    }
    set_is_save_open(false);
  };

  const load_qr = (qr: QrCodeResource) => {
    const a = qr.attributes;
    set_qr_type(a.type);
    set_qr_code(a.qr_code ?? "");
    set_qr_settings(a.settings ?? DEFAULT_QR_SETTINGS);
    const content = a.content ?? "";
    if (a.type === "url") set_url_data({ url: content });
    else if (a.type === "phone")
      set_phone_data({ phone: content.replace("tel:", "") });
    else set_qr_text(content);
    toast.success(t("qr-codes.messages.loaded", { name: a.name }));
  };

  const edit_qr = (qr: QrCodeResource) => {
    load_qr(qr);
    set_save_name(qr.attributes.name);
    set_editing_id(qr.id);
    set_is_save_open(true);
  };

  const handle_download = () => {
    if (!qr_code) return;
    const link = document.createElement("a");
    link.href = qr_code;
    link.download = `qr-${qr_type}-${Date.now()}.png`;
    link.click();
    toast.success(t("qr-codes.messages.downloaded") || "Código QR descargado");
  };

  const handle_copy = async () => {
    if (!qr_code) return;
    try {
      const res = await fetch(qr_code);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob }),
      ]);
      toast.success(
        t("qr-codes.messages.copied") || "Código QR copiado al portapapeles",
      );
    } catch {
      navigator.clipboard.writeText(qr_code);
      toast.success(
        t("qr-codes.messages.copied") || "URL del código QR copiada",
      );
    }
  };

  const render_form = () => {
    switch (qr_type) {
      case "url":
        return (
          <div className="flex flex-col gap-2">
            <Label>{t("qr-codes.form.website_url")}</Label>
            <Input
              type="url"
              placeholder={t("qr-codes.form.website_url_placeholder")}
              value={url_data.url}
              onChange={(e) => set_url_data({ url: e.target.value })}
            />
          </div>
        );
      case "email":
        return (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.email")}</Label>
              <Input
                type="email"
                placeholder={t("qr-codes.form.email_placeholder")}
                value={email_data.email}
                onChange={(e) =>
                  set_email_data({ ...email_data, email: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.subject_optional")}</Label>
              <Input
                placeholder={t("qr-codes.form.subject_placeholder")}
                value={email_data.subject}
                onChange={(e) =>
                  set_email_data({ ...email_data, subject: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.message_optional")}</Label>
              <Textarea
                placeholder={t("qr-codes.form.message_placeholder")}
                value={email_data.body}
                onChange={(e) =>
                  set_email_data({ ...email_data, body: e.target.value })
                }
                rows={3}
              />
            </div>
          </div>
        );
      case "phone":
        return (
          <div className="flex flex-col gap-2">
            <Label>{t("qr-codes.form.phone")}</Label>
            <PhoneInput
              defaultCountry="CO"
              placeholder={t("qr-codes.form.phone_placeholder")}
              value={phone_data.phone}
              onChange={(val) => set_phone_data({ phone: val || "" })}
            />
          </div>
        );
      case "wifi":
        return (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.wifi_name")}</Label>
              <Input
                placeholder={t("qr-codes.form.wifi_name_placeholder")}
                value={wifi_data.ssid}
                onChange={(e) =>
                  set_wifi_data({ ...wifi_data, ssid: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.wifi_password")}</Label>
              <Input
                type="password"
                placeholder={t("qr-codes.form.wifi_password_placeholder")}
                value={wifi_data.password}
                onChange={(e) =>
                  set_wifi_data({ ...wifi_data, password: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.wifi_security")}</Label>
              <Select
                value={wifi_data.security}
                onValueChange={(v) =>
                  set_wifi_data({ ...wifi_data, security: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WPA">WPA/WPA2</SelectItem>
                  <SelectItem value="WEP">WEP</SelectItem>
                  <SelectItem value="nopass">{t("qr-codes.form.no_password")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Switch
                id="hidden-wifi"
                checked={wifi_data.hidden}
                onCheckedChange={(v) =>
                  set_wifi_data({ ...wifi_data, hidden: v })
                }
              />
              <Label htmlFor="hidden-wifi" className="cursor-pointer">
                {t("qr-codes.form.hidden_network")}
              </Label>
            </div>
          </div>
        );
      case "vcard":
        return (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>{t("qr-codes.form.first_name")}</Label>
                <Input
                  placeholder={t("qr-codes.form.first_name_placeholder")}
                  value={vcard_data.first_name}
                  onChange={(e) =>
                    set_vcard_data({
                      ...vcard_data,
                      first_name: e.target.value,
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>{t("qr-codes.form.last_name")}</Label>
                <Input
                  placeholder={t("qr-codes.form.last_name_placeholder")}
                  value={vcard_data.last_name}
                  onChange={(e) =>
                    set_vcard_data({ ...vcard_data, last_name: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>{t("qr-codes.form.organization")}</Label>
                <Input
                  placeholder={t("qr-codes.form.organization_placeholder")}
                  value={vcard_data.organization}
                  onChange={(e) =>
                    set_vcard_data({
                      ...vcard_data,
                      organization: e.target.value,
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>{t("qr-codes.form.role")}</Label>
                <Input
                  placeholder={t("qr-codes.form.role_placeholder")}
                  value={vcard_data.title}
                  onChange={(e) =>
                    set_vcard_data({ ...vcard_data, title: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>{t("qr-codes.form.phone")}</Label>
                <PhoneInput
                  defaultCountry="CO"
                  placeholder={t("qr-codes.form.phone_placeholder")}
                  value={vcard_data.phone}
                  onChange={(val) =>
                    set_vcard_data({ ...vcard_data, phone: val || "" })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>{t("qr-codes.form.email")}</Label>
                <Input
                  type="email"
                  placeholder={t("qr-codes.form.email_contact_placeholder")}
                  value={vcard_data.email}
                  onChange={(e) =>
                    set_vcard_data({ ...vcard_data, email: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.website")}</Label>
              <Input
                type="url"
                placeholder={t("qr-codes.form.website_placeholder")}
                value={vcard_data.website}
                onChange={(e) =>
                  set_vcard_data({ ...vcard_data, website: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.address")}</Label>
              <Textarea
                placeholder={t("qr-codes.form.address_placeholder")}
                value={vcard_data.address}
                onChange={(e) =>
                  set_vcard_data({ ...vcard_data, address: e.target.value })
                }
                rows={2}
              />
            </div>
          </div>
        );
      case "event":
        return (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.event_title")}</Label>
              <Input
                placeholder={t("qr-codes.form.event_title_placeholder")}
                value={event_data.title}
                onChange={(e) =>
                  set_event_data({ ...event_data, title: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.description")}</Label>
              <Textarea
                placeholder={t("qr-codes.form.event_description_placeholder")}
                value={event_data.description}
                onChange={(e) =>
                  set_event_data({ ...event_data, description: e.target.value })
                }
                rows={2}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>{t("qr-codes.form.location")}</Label>
              <Input
                placeholder={t("qr-codes.form.location_placeholder")}
                value={event_data.location}
                onChange={(e) =>
                  set_event_data({ ...event_data, location: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>{t("qr-codes.form.start_date")}</Label>
                <Input
                  type="date"
                  value={event_data.start_date}
                  onChange={(e) =>
                    set_event_data({
                      ...event_data,
                      start_date: e.target.value,
                    })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>{t("qr-codes.form.start_time")}</Label>
                <Input
                  type="time"
                  value={event_data.start_time}
                  onChange={(e) =>
                    set_event_data({
                      ...event_data,
                      start_time: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>{t("qr-codes.form.end_date_optional")}</Label>
                <Input
                  type="date"
                  value={event_data.end_date}
                  onChange={(e) =>
                    set_event_data({ ...event_data, end_date: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>{t("qr-codes.form.end_time_optional")}</Label>
                <Input
                  type="time"
                  value={event_data.end_time}
                  onChange={(e) =>
                    set_event_data({ ...event_data, end_time: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="flex flex-col gap-2">
            <Label>{t("qr-codes.form.text_to_encode")}</Label>
            <Textarea
              placeholder={t("qr-codes.form.text_placeholder")}
              value={qr_text}
              onChange={(e) => set_qr_text(e.target.value)}
              rows={4}
            />
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Generator + Preview */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Config panel (7 cols) */}
        <Card className="lg:col-span-7 border-border/80 shadow-2xs">
          <CardHeader className="border-b border-border/40 pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Sliders className="size-4 text-primary" />
              <span>{t("qr-codes.config_title")}</span>
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              {t("qr-codes.config_desc")}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 flex flex-col gap-6">
            {/* Visual Type Selector Grid */}
            <div className="flex flex-col gap-2">
              <Label className="text-xs font-semibold text-muted-foreground">
                {t("qr-codes.type_label")}
              </Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {qr_types_list.map((item) => {
                  const Icon = item.icon;
                  const isSelected = qr_type === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => set_qr_type(item.value)}
                      className={cn(
                        "flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all text-left cursor-pointer",
                        isSelected
                          ? "bg-primary/10 text-primary border-primary shadow-2xs"
                          : "bg-card text-muted-foreground border-border/70 hover:bg-muted/50 hover:text-foreground",
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Form per QR Type */}
            <div className="p-4 rounded-xl bg-muted/20 border border-border/60">
              {render_form()}
            </div>

            {/* Customize Tabs */}
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">
                  {t("qr-codes.tabs.basic")}
                </TabsTrigger>
                <TabsTrigger value="design">
                  {t("qr-codes.tabs.design")}
                </TabsTrigger>
                <TabsTrigger value="advanced">
                  {t("qr-codes.tabs.advanced")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="flex flex-col gap-4 pt-4">
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs">
                    <Label>{t("qr-codes.settings.size")}</Label>
                    <span className="font-mono text-muted-foreground">
                      {qr_settings.size}px
                    </span>
                  </div>
                  <Slider
                    value={[qr_settings.size]}
                    onValueChange={([v]) =>
                      set_qr_settings({ ...qr_settings, size: v })
                    }
                    min={100}
                    max={1000}
                    step={10}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label>{t("qr-codes.settings.error_correction")}</Label>
                  <Select
                    value={qr_settings.error_level}
                    onValueChange={(v) =>
                      set_qr_settings({ ...qr_settings, error_level: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="L">{t("qr-codes.settings.error_low")}</SelectItem>
                      <SelectItem value="M">{t("qr-codes.settings.error_medium")}</SelectItem>
                      <SelectItem value="Q">{t("qr-codes.settings.error_high")}</SelectItem>
                      <SelectItem value="H">{t("qr-codes.settings.error_very_high")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs">
                    <Label>{t("qr-codes.settings.margin")}</Label>
                    <span className="font-mono text-muted-foreground">
                      {qr_settings.margin}px
                    </span>
                  </div>
                  <Slider
                    value={[qr_settings.margin]}
                    onValueChange={([v]) =>
                      set_qr_settings({ ...qr_settings, margin: v })
                    }
                    min={0}
                    max={10}
                    step={1}
                  />
                </div>
              </TabsContent>

              <TabsContent value="design" className="flex flex-col gap-5 pt-4">
                {/* Presets Palette */}
                <div className="flex flex-col gap-2">
                  <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Palette className="size-3.5" />
                    <span>{t("qr-codes.settings.palette")}</span>
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {color_presets.map((preset) => {
                      const isSelected =
                        qr_settings.fg_color === preset.fg &&
                        qr_settings.bg_color === preset.bg;
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() =>
                            set_qr_settings({
                              ...qr_settings,
                              fg_color: preset.fg,
                              bg_color: preset.bg,
                            })
                          }
                          className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer",
                            isSelected
                              ? "border-primary bg-primary/10 shadow-2xs text-primary"
                              : "border-border/60 bg-card hover:bg-muted/50 text-muted-foreground",
                          )}
                        >
                          <span
                            className="size-3.5 rounded-full border border-black/10 shrink-0"
                            style={{ backgroundColor: preset.fg }}
                          />
                          <span>{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label>{t("qr-codes.settings.code_color")}</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={qr_settings.fg_color}
                        onChange={(e) =>
                          set_qr_settings({
                            ...qr_settings,
                            fg_color: e.target.value,
                          })
                        }
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={qr_settings.fg_color}
                        placeholder="#000000"
                        onChange={(e) =>
                          set_qr_settings({
                            ...qr_settings,
                            fg_color: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>{t("qr-codes.settings.background_color")}</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={qr_settings.bg_color}
                        onChange={(e) =>
                          set_qr_settings({
                            ...qr_settings,
                            bg_color: e.target.value,
                          })
                        }
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={qr_settings.bg_color}
                        placeholder="#FFFFFF"
                        onChange={(e) =>
                          set_qr_settings({
                            ...qr_settings,
                            bg_color: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="has-gradient"
                      checked={qr_settings.has_gradient}
                      onCheckedChange={(v) =>
                        set_qr_settings({ ...qr_settings, has_gradient: v })
                      }
                    />
                    <Label htmlFor="has-gradient" className="cursor-pointer">
                      {t("qr-codes.settings.use_gradient")}
                    </Label>
                  </div>
                  {qr_settings.has_gradient && (
                    <div className="flex flex-col gap-4 pl-4 border-l-2 border-primary/30">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-2">
                          <Label>{t("qr-codes.settings.gradient_start")}</Label>
                          <Input
                            type="color"
                            value={qr_settings.gradient_start_color}
                            onChange={(e) =>
                              set_qr_settings({
                                ...qr_settings,
                                gradient_start_color: e.target.value,
                              })
                            }
                            className="w-full h-10 p-1 cursor-pointer"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <Label>{t("qr-codes.settings.gradient_end")}</Label>
                          <Input
                            type="color"
                            value={qr_settings.gradient_end_color}
                            onChange={(e) =>
                              set_qr_settings({
                                ...qr_settings,
                                gradient_end_color: e.target.value,
                              })
                            }
                            className="w-full h-10 p-1 cursor-pointer"
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label>{t("qr-codes.settings.gradient_direction")}</Label>
                        <Select
                          value={qr_settings.gradient_direction}
                          onValueChange={(v) =>
                            set_qr_settings({
                              ...qr_settings,
                              gradient_direction: v,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="to-right">
                              {t("qr-codes.settings.direction_horizontal")}
                            </SelectItem>
                            <SelectItem value="to-bottom">
                              {t("qr-codes.settings.direction_vertical")}
                            </SelectItem>
                            <SelectItem value="diagonal">{t("qr-codes.settings.direction_diagonal")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent
                value="advanced"
                className="flex flex-col gap-4 pt-4"
              >
                <div className="flex flex-col gap-2">
                  <Label>{t("qr-codes.settings.dot_style")}</Label>
                  <Select
                    value={qr_settings.dot_style}
                    onValueChange={(v) =>
                      set_qr_settings({ ...qr_settings, dot_style: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="square">{t("qr-codes.settings.square")}</SelectItem>
                      <SelectItem value="rounded">{t("qr-codes.settings.rounded")}</SelectItem>
                      <SelectItem value="dots">{t("qr-codes.settings.dots")}</SelectItem>
                      <SelectItem value="classy">{t("qr-codes.settings.classy")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>{t("qr-codes.settings.corner_style")}</Label>
                  <Select
                    value={qr_settings.corner_style}
                    onValueChange={(v) =>
                      set_qr_settings({ ...qr_settings, corner_style: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="square">{t("qr-codes.settings.corner_square")}</SelectItem>
                      <SelectItem value="rounded">{t("qr-codes.settings.corner_rounded")}</SelectItem>
                      <SelectItem value="extra-rounded">
                        {t("qr-codes.settings.corner_extra_rounded")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>
            </Tabs>

            <Button onClick={generate_qr_code} className="w-full" size="lg">
              <QrCode data-icon="inline-start" />
              {t("qr-codes.preview.generate_btn")}
            </Button>
          </CardContent>
        </Card>

        {/* Preview panel (5 cols, sticky) */}
        <Card className="lg:col-span-5 border-border/80 shadow-2xs lg:sticky lg:top-20">
          <CardHeader className="border-b border-border/40 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <span>{t("qr-codes.preview.title")}</span>
              </CardTitle>
              <Badge
                variant="outline"
                className="capitalize text-xs bg-muted/50 border-border"
              >
                {t(`qr-codes.types.${qr_type}`) || qr_type}
              </Badge>
            </div>
            <CardDescription className="text-xs text-muted-foreground">
              {t("qr-codes.preview.subtitle")}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 flex flex-col items-center gap-6">
            {qr_code ? (
              <>
                <div className="p-5 bg-white rounded-2xl shadow-xs border border-border flex items-center justify-center">
                  <Image
                    src={qr_code}
                    alt="Código QR generado"
                    width={260}
                    height={260}
                    unoptimized
                    className="max-w-full h-auto object-contain"
                    style={{ maxWidth: "260px" }}
                  />
                </div>

                <div className="flex gap-2 flex-wrap justify-center w-full">
                  <Button
                    onClick={handle_download}
                    variant="default"
                    size="sm"
                    className="flex-1"
                  >
                    <Download data-icon="inline-start" />
                    {t("qr-codes.preview.download")}
                  </Button>
                  <Button
                    onClick={handle_copy}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Copy data-icon="inline-start" />
                    {t("qr-codes.preview.copy")}
                  </Button>
                  <Button
                    onClick={open_save_dialog}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    disabled={is_mutating}
                  >
                    <Save data-icon="inline-start" />
                    {t("qr-codes.preview.save")}
                  </Button>
                </div>

                <div className="text-center text-xs text-muted-foreground flex flex-col gap-1">
                  <p className="font-mono">
                    {qr_settings.size}×{qr_settings.size}px · {t("qr-codes.settings.error_level_label")}: {qr_settings.error_level}
                  </p>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
                <div className="size-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                  <QrCode className="size-8 opacity-40 text-primary" />
                </div>
                <p className="font-semibold text-foreground text-sm">
                  {t("qr-codes.preview.empty_title")}
                </p>
                <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                  {t("qr-codes.preview.empty_desc")}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Saved QRs Grid */}
      <div className="flex flex-col gap-4 pt-4 border-t border-border/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-lg font-bold tracking-tight">
              {t("qr-codes.saved.title")}
            </h2>
            <p className="text-xs text-muted-foreground">
              {t("qr-codes.saved.count").replace(
                "{count}",
                String(qr_codes.length),
              )}
            </p>
          </div>
        </div>

        <SavedQrGrid
          qr_codes={qr_codes}
          is_loading={is_list_loading}
          on_load={load_qr}
          on_edit={edit_qr}
          on_delete={(id) => destroy.mutateAsync(id)}
        />
      </div>

      <SaveQrDialog
        is_open={is_save_open}
        on_open_change={set_is_save_open}
        qr_image={qr_code}
        qr_type={qr_type}
        name={save_name}
        on_name_change={set_save_name}
        on_submit={handle_save}
        is_editing={!!editing_id}
        is_submitting={is_mutating}
      />
    </div>
  );
}
