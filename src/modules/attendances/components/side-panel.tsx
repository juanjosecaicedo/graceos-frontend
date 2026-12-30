import type { ReactNode } from "react";

export function SidePanel({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-4 rounded-xl bg-card p-5 shadow-xs ring-1 ring-foreground/10">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="text-pretty text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}
