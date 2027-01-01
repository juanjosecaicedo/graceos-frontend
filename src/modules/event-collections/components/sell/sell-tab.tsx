"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import type { Cart } from "../../hooks/useCart";
import type { ItemResource } from "../../types/inventory";
import { Checkout } from "./checkout";
import { MobileCartBar } from "./mobile-cart-bar";
import { ProductCard } from "./product-card";

const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** En pantallas anchas los productos y el cobro van juntos; en las demás, uno después del otro. */
export function SellTab({ collectionId, items, cart }: { collectionId: string; items: ItemResource[]; cart: Cart }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [wantsToPay, setWantsToPay] = useState(false);
  const isEmpty = cart.units === 0;
  const isPaying = wantsToPay && !isEmpty;
  const visible = items.filter(({ attributes }) => normalize(attributes.name).includes(normalize(search.trim())));

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className={cn("flex min-w-0 flex-col gap-3.5", isPaying && "max-lg:hidden")}>
        <Input
          type="search"
          aria-label={t("eventCollections.sell.search")}
          placeholder={t("eventCollections.sell.search")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-11 w-full bg-card sm:w-80"
        />
        {visible.length === 0 && <p className="py-4 text-muted-foreground">{t("eventCollections.sell.no_match")}</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
          {visible.map((item) => <ProductCard key={item.id} item={item} cart={cart} />)}
        </div>
      </div>
      <section aria-label={t("eventCollections.sell.heading")} className={cn("flex flex-col gap-4 rounded-xl bg-card p-4.5 ring-1 ring-foreground/10 lg:sticky lg:top-4", !isPaying && "max-lg:hidden")}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t("eventCollections.sell.heading")}</h2>
          <Button type="button" variant="ghost" className="h-11 text-primary lg:hidden dark:text-green-400" onClick={() => setWantsToPay(false)}>{t("eventCollections.sell.add_more")}</Button>
        </div>
        {isEmpty
          ? <p className="py-3 text-pretty text-muted-foreground">{t("eventCollections.sell.empty_cart")}</p>
          : <Checkout collectionId={collectionId} cart={cart} onSold={() => setWantsToPay(false)} />}
      </section>
      {!isEmpty && !isPaying && <MobileCartBar cart={cart} onContinue={() => { setWantsToPay(true); window.scrollTo({ top: 0 }); }} />}
    </div>
  );
}
