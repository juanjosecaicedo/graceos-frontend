"use client";

import { useRouter } from "next/navigation";
import { PublicMemberLookupCard } from "@/modules/appointments/components/PublicMemberLookupCard";
import { CalendarCheck, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

export default function AppointmentLookupPage() {
  const router = useRouter();

  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4 py-12">
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide uppercase">
            <CalendarCheck className="h-4 w-4" />
            <span>Identificación de Miembro</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-primary">
            Consulta tu Documento
          </h1>
          <p className="text-muted-foreground text-sm">
            Ingresa tu cédula o documento registrado para ingresar a tus citas.
          </p>
        </div>

        <PublicMemberLookupCard
          onSuccess={() => {
            router.push("/register/appointments");
          }}
        />

        <div className="text-center space-y-2 text-xs text-muted-foreground pt-4">
          <div className="flex items-center justify-center gap-1.5 font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>Sistema Seguro de Administración Pastoral</span>
          </div>
          <p>© {currentYear} Iglesia GraceOS. Todos los derechos reservados.</p>
        </div>
      </div>
    </div>
  );
}
