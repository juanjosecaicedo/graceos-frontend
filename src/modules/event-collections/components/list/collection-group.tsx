import type { CollectionResource } from "../../types";
import { CollectionRow } from "./collection-row";

export function CollectionGroup({ title, collections }: { title: string; collections: CollectionResource[] }) {
  if (collections.length === 0) return null;

  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="font-semibold text-muted-foreground">{title}</h2>
      <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
        {collections.map((collection) => <CollectionRow key={collection.id} collection={collection} />)}
      </ul>
    </section>
  );
}
