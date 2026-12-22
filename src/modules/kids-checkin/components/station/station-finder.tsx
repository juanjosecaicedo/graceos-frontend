"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useDebouncedValue } from "@/modules/teams/hooks/useDebouncedValue";
import { useFamilySearch } from "../../hooks/useKidsCheckinQueries";
import { StationFamily } from "../../types";
import { StationFamilyResult } from "./station-family-result";
import { StationScanForm } from "./station-scan-form";

interface Props {
  churchId?: number;
  onFound: (family: StationFamily) => void;
}

/** Scan the parents' QR or search by family name, last name, phone or document. */
export function StationFinder({ churchId, onFound }: Props) {
  const { t } = useTranslation();
  const [term, setTerm] = useState("");
  const debounced = useDebouncedValue(term, 350);
  const { data, isFetching } = useFamilySearch(churchId, debounced);
  const results = data?.data ?? [];

  return (
    <div className="space-y-4">
      <StationScanForm onFound={onFound} />
      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={t("kids_checkin.station.search_placeholder")}
              aria-label={t("kids_checkin.station.search_placeholder")}
              className="h-12 pl-9 text-base"
            />
          </div>
          {isFetching && <Skeleton className="h-16 w-full" />}
          {!isFetching && debounced.trim().length >= 3 && results.length === 0 && (
            <p className="text-sm text-muted-foreground">{t("kids_checkin.station.no_results")}</p>
          )}
          <ul className="space-y-2">
            {results.map((family) => (
              <StationFamilyResult key={family.family.id} family={family} onSelect={() => onFound(family)} />
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
