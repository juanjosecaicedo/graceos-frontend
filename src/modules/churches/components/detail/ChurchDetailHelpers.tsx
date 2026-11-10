import { CheckCircle2, ExternalLink, XCircle } from "lucide-react";

export const STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  development: "secondary",
  inactive: "destructive",
  closed: "outline",
};

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  href?: string;
  action?: React.ReactNode;
}

export function InfoRow({ icon, label, value, href, action }: InfoRowProps) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <div className="size-8 rounded-lg bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-mono font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
        {href ? (
          <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="text-xs font-semibold text-primary hover:underline break-words flex items-center gap-1"
          >
            <span>{value}</span>
            {href.startsWith("http") && <ExternalLink className="size-3 shrink-0" />}
          </a>
        ) : (
          <p className="text-xs font-semibold text-foreground break-words">{value}</p>
        )}
        {action}
      </div>
    </div>
  );
}

export function FeatureBadge({ label, active }: { label: string; active?: boolean }) {
  return (
    <div
      className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all ${
        active
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
          : "bg-muted/40 text-muted-foreground border-border/80"
      }`}
    >
      {active ? <CheckCircle2 className="size-4 text-emerald-500 shrink-0" /> : <XCircle className="size-4 text-muted-foreground/60 shrink-0" />}
      <span className="truncate">{label}</span>
    </div>
  );
}

export function formatFoundationDate(dateStr?: string | null, locale?: string): string | null {
  if (!dateStr) return null;
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-CO", { year: "numeric", month: "long", day: "numeric" }).format(new Date(dateStr));
}

export function getGoogleMapsUrl(lat?: string | null, lng?: string | null, location?: string): string | null {
  if (lat && lng) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
  if (location) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  return null;
}
