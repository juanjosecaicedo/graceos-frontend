"use client";

import { useCallback, useMemo, useState } from "react";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";

const STORAGE_KEY = "graceos_worship_church_id";

function readStoredChurchId(): number | undefined {
  if (typeof window === "undefined") return undefined;
  const raw = window.sessionStorage.getItem(STORAGE_KEY);
  const parsed = raw ? Number(raw) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

export function useWorshipChurch() {
  const { data, isLoading } = useChurches({ page: 1, per_page: 50 });
  const churches = useMemo(() => data?.data ?? [], [data]);
  const [selectedId, setSelectedId] = useState<number | undefined>(() =>
    readStoredChurchId(),
  );

  const activeChurchId = useMemo(() => {
    if (selectedId && churches.some((c) => Number(c.id) === selectedId)) {
      return selectedId;
    }
    return churches.length > 0 ? Number(churches[0].id) : 0;
  }, [selectedId, churches]);

  const setActiveChurchId = useCallback((id: number) => {
    setSelectedId(id);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(STORAGE_KEY, String(id));
    }
  }, []);

  return {
    churches,
    activeChurchId,
    setActiveChurchId,
    isLoadingChurches: isLoading,
  };
}
