import type { ItemVariant } from "../../types/inventory";

/** "S 6, M 0, L 9". Nada cuando el producto no viene en tallas o colores. */
export function VariantStock({ variants }: { variants: ItemVariant[] }) {
  const named = variants.filter(({ name }) => name);
  if (named.length === 0) return null;
  return <p className="text-muted-foreground tabular-nums">{named.map(({ name, stock }) => `${name} ${stock}`).join(", ")}</p>;
}
