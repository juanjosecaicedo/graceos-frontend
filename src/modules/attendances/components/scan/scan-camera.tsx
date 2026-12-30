"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { CameraOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

type CameraError = "denied" | "unavailable";

/** What the square on screen shows. The code of the card is dense, so it is not scaled down much. */
function wholeSquare({ videoWidth, videoHeight }: HTMLVideoElement) {
  const side = Math.min(videoWidth, videoHeight);
  const scaled = Math.min(side, 800);
  return { x: (videoWidth - side) / 2, y: (videoHeight - side) / 2, width: side, height: side, downScaledWidth: scaled, downScaledHeight: scaled };
}

export function ScanCamera({ onToken }: { onToken: (token: string) => void }) {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<CameraError | null>(null);
  const [attempt, setAttempt] = useState(0);
  // Que cambie la función no debe reiniciar la cámara.
  const handleToken = useEffectEvent(onToken);

  useEffect(() => {
    let scanner: { start: () => Promise<void>; destroy: () => void } | undefined;
    let isClosed = false;

    async function start() {
      try {
        const { default: QrScanner } = await import("qr-scanner");
        if (isClosed || !videoRef.current) return;
        scanner = new QrScanner(videoRef.current, ({ data }) => handleToken(data), {
          preferredCamera: "environment",
          maxScansPerSecond: 8,
          calculateScanRegion: wholeSquare,
          returnDetailedScanResult: true,
          onDecodeError: () => { /* no hay un código delante */ },
        });
        // Aparte: qr-scanner oculta si el permiso fue negado.
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        stream.getTracks().forEach((track) => track.stop());
        if (!isClosed) await scanner.start();
      } catch (reason) {
        if (!isClosed) setError(reason instanceof DOMException && reason.name === "NotAllowedError" ? "denied" : "unavailable");
      }
    }

    start();
    return () => {
      isClosed = true;
      scanner?.destroy();
    };
  }, [attempt]);

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 rounded-lg bg-muted p-4">
        <p className="flex gap-2.5 text-pretty"><CameraOff aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{t(`attendances.scan.camera_${error}`)}</p>
        <Button variant="outline" className="h-11 bg-card sm:h-9" onClick={() => { setError(null); setAttempt(attempt + 1); }}>
          {t("attendances.retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="relative aspect-square max-h-[45svh] w-full overflow-hidden rounded-lg bg-neutral-900">
      <video ref={videoRef} muted playsInline aria-label={t("attendances.scan.video")} className="size-full object-cover" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-[10%] rounded-2xl border-4 border-white/80" />
    </div>
  );
}
