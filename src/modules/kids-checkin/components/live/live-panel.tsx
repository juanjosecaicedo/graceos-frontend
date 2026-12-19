import { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

interface Props {
  title: string;
  empty: string;
  count: number;
  children: ReactNode;
}

export function LivePanel({ title, empty, count, children }: Props) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
        {count > 0 && <Badge variant="secondary">{count}</Badge>}
      </div>
      {count === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : <ul className="space-y-2">{children}</ul>}
    </section>
  );
}
