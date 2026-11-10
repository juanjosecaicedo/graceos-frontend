"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";
import { getCountryByCode } from "@/constants/countries";
import type { ChurchResource } from "@/modules/churches/types";

export function ChurchCountryCell({ church }: { church: ChurchResource }) {
  const country = church.attributes.country;
  if (!country) return null;

  return (
    <div className="flex items-center gap-1.5">
      <Image src={`https://flagcdn.com/w20/${country.toLowerCase()}.png`} alt="" aria-hidden="true" width={20} height={20} />
      <span>{getCountryByCode(country)?.label ?? country}</span>
    </div>
  );
}

export function ChurchLocationCell({ church }: { church: ChurchResource }) {
  const { city, address, state } = church.attributes;

  return (
    <div className="flex items-center gap-1">
      <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
      <div>
        <div className="text-sm">{city}</div>
        {address && <div className="text-xs text-muted-foreground">{address}</div>}
        {state && <div className="text-xs text-muted-foreground">{state}</div>}
      </div>
    </div>
  );
}
