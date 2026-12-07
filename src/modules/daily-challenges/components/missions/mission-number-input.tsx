"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

interface Props {
  value: number;
  label: string;
  onCommit: (value: number) => void;
}

/** A small number field that saves when it loses focus or on Enter. */
export function MissionNumberInput({ value, label, onCommit }: Props) {
  const [draft, setDraft] = useState(String(value));
  const [lastValue, setLastValue] = useState(value);

  if (value !== lastValue) {
    setLastValue(value);
    setDraft(String(value));
  }

  const commit = () => {
    const next = Number(draft);
    if (draft.trim() === "" || Number.isNaN(next)) return setDraft(String(value));
    if (next !== value) onCommit(next);
  };

  return (
    <Input
      type="number"
      inputMode="numeric"
      aria-label={label}
      className="h-8 w-20"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
}
