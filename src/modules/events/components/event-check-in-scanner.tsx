"use client";

import { useState, useRef, useEffect } from "react";
import { useEventRegistrationMutations } from "@/modules/events/hooks/useEventRegistrationMutations";
import { EventRegistration } from "@/modules/events/types";
import {
  getRegistrationStatusBadge,
  getPaymentStatusBadge,
} from "@/modules/events/components/event-registrations-columns";
import { useTranslation } from "@/context/i18n-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  QrCode,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  User,
} from "lucide-react";

// Sound Synthesizer using Web Audio API for tactile scanner feedback
function playSound(type: "success" | "warning" | "error") {
  try {
    const AudioContext =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof window.AudioContext })
        .webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "success") {
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === "warning") {
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.setValueAtTime(349.23, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } else {
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    }
  } catch {
    // Ignore audio autoplay restrictions if blocked
  }
}

export function EventCheckInScanner() {
  const { t } = useTranslation();
  const { checkInRegistration } = useEventRegistrationMutations();

  const [code, setCode] = useState("");
  const [lastScanned, setLastScanned] = useState<{
    registration?: EventRegistration;
    status: "success" | "already_checked_in" | "payment_pending" | "error";
    message?: string;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  // Keep input focused automatically for physical QR / barcode readers
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return;

    try {
      const response = await checkInRegistration.mutateAsync(cleanCode);
      const reg =
        response?.attributes ?? (response as unknown as EventRegistration);

      if (reg) {
        if (
          reg.checked_in_at &&
          new Date(reg.checked_in_at).getTime() < Date.now() - 5000
        ) {
          playSound("warning");
          setLastScanned({
            registration: reg,
            status: "already_checked_in",
            message: "Este participante ya realizó su check-in anteriormente.",
          });
        } else if (reg.balance_due > 0) {
          playSound("warning");
          setLastScanned({
            registration: reg,
            status: "payment_pending",
            message: `Check-in realizado, pero tiene un saldo pendiente de $${reg.balance_due.toLocaleString()}.`,
          });
        } else {
          playSound("success");
          setLastScanned({
            registration: reg,
            status: "success",
            message: "Check-in realizado con éxito.",
          });
        }
      } else {
        playSound("success");
        setLastScanned({
          status: "success",
          message: "Check-in completado.",
        });
      }

      setCode("");
    } catch (err: unknown) {
      playSound("error");
      const errorMsg =
        (err as { message?: string })?.message ||
        "Código de inscripción no válido o no encontrado";
      setLastScanned({
        status: "error",
        message: errorMsg,
      });
    } finally {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const participantName = lastScanned?.registration
    ? lastScanned.registration.registrant_type === "member" &&
      lastScanned.registration.member
      ? `${lastScanned.registration.member.first_name} ${lastScanned.registration.member.last_name}`
      : lastScanned.registration.guest_name || "Invitado"
    : null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Tarjeta del Escáner */}
      <Card className="border border-border/80 shadow-md">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto p-3 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 w-max mb-2">
            <QrCode className="h-8 w-8" />
          </div>
          <CardTitle className="text-xl">
            Escáner de Código QR / Check-in
          </CardTitle>
          <CardDescription>
            Escanea el código QR con tu lector de código de barras o escribe el
            código de inscripción (ej: REG-EVT-X8K9L2).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleScanSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                ref={inputRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Escanea o escribe el código (REG-EVT-...)"
                className="pl-11 h-12 text-lg font-mono tracking-wider uppercase"
                disabled={checkInRegistration.isPending}
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-12 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
              disabled={checkInRegistration.isPending || !code.trim()}
            >
              {checkInRegistration.isPending ? "Verificando..." : "Procesar"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Respuesta Visual Instantánea */}
      {lastScanned && (
        <Card
          className={`border-2 transition-all duration-300 shadow-lg ${
            lastScanned.status === "success"
              ? "border-emerald-500 bg-emerald-500/5 dark:bg-emerald-950/20"
              : lastScanned.status === "already_checked_in" ||
                  lastScanned.status === "payment_pending"
                ? "border-amber-500 bg-amber-500/5 dark:bg-amber-950/20"
                : "border-rose-500 bg-rose-500/5 dark:bg-rose-950/20"
          }`}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              {lastScanned.status === "success" && (
                <div className="p-2.5 rounded-full bg-emerald-500 text-white">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
              )}
              {(lastScanned.status === "already_checked_in" ||
                lastScanned.status === "payment_pending") && (
                <div className="p-2.5 rounded-full bg-amber-500 text-white">
                  <AlertTriangle className="h-6 w-6" />
                </div>
              )}
              {lastScanned.status === "error" && (
                <div className="p-2.5 rounded-full bg-rose-500 text-white">
                  <XCircle className="h-6 w-6" />
                </div>
              )}

              <div>
                <CardTitle className="text-lg font-bold">
                  {lastScanned.status === "success" && "¡Check-in Exitoso!"}
                  {lastScanned.status === "already_checked_in" &&
                    "Participante Ya Registrado"}
                  {lastScanned.status === "payment_pending" &&
                    "Check-in con Pago Pendiente"}
                  {lastScanned.status === "error" && "Error en Registro"}
                </CardTitle>
                <CardDescription className="text-sm font-medium">
                  {lastScanned.message}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          {lastScanned.registration && (
            <CardContent className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-background/80 border text-sm">
                <div>
                  <span className="text-xs text-muted-foreground uppercase font-semibold">
                    Participante
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <User className="h-4 w-4 text-indigo-600" />
                    <span className="font-bold text-base">
                      {participantName}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-[10px] uppercase font-mono"
                    >
                      {lastScanned.registration.registrant_type === "member"
                        ? "Miembro"
                        : "Invitado"}
                    </Badge>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-muted-foreground uppercase font-semibold">
                    Código
                  </span>
                  <div className="font-mono font-bold text-base mt-1 text-indigo-600 dark:text-indigo-400">
                    {lastScanned.registration.registration_code}
                  </div>
                </div>

                <div>
                  <span className="text-xs text-muted-foreground uppercase font-semibold">
                    Estado de Inscripción
                  </span>
                  <div className="mt-1">
                    {getRegistrationStatusBadge(
                      lastScanned.registration.status,
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-xs text-muted-foreground uppercase font-semibold">
                    Estado de Pago
                  </span>
                  <div className="mt-1">
                    {getPaymentStatusBadge(
                      lastScanned.registration.payment_status,
                      lastScanned.registration.balance_due,
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          )}

          <CardFooter className="pt-0 justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLastScanned(null);
                inputRef.current?.focus();
              }}
            >
              Escanear otro código
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
