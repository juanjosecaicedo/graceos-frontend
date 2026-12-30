import type { ReactNode } from "react";
import { cn } from "cn";

/** A card of the profile, with a real heading so it can be reached by screen readers. */
export function ProfileSection({ id, title, action, className, children }: {
  id?: string;
  title: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-label={title}
      className={cn("flex scroll-mt-24 flex-col gap-4 rounded-xl bg-card p-5 text-sm text-card-foreground shadow-xs ring-1 ring-foreground/10", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
