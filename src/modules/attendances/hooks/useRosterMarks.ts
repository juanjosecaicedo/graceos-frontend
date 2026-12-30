import { useEffect, useMemo, useState } from "react";
import type { RosterPerson } from "../types/gatherings";

type Marks = Record<number, boolean>;

const storageKey = (key: string) => `attendance-marks:${key}`;

function readMarks(key: string): Marks {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey(key)) ?? "{}");
  } catch {
    return {};
  }
}

/**
 * What the user marked or unmarked and has not saved. It survives leaving the
 * page: at the door people switch apps and screens all the time.
 */
export function useRosterMarks(key: string, people: RosterPerson[]) {
  const [marks, setMarks] = useState<Marks>(() => readMarks(key));

  const changes = useMemo(
    () => people.filter(({ id, present }) => marks[id] !== undefined && marks[id] !== present),
    [people, marks],
  );
  const isDirty = changes.length > 0;

  useEffect(() => {
    try {
      if (isDirty) sessionStorage.setItem(storageKey(key), JSON.stringify(marks));
      else sessionStorage.removeItem(storageKey(key));
    } catch { /* sin almacenamiento, las marcas viven en la página */ }
  }, [key, marks, isDirty]);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  /** Forgets what was saved, but not what changed while it was being saved. */
  const settle = (present: number[], absent: number[]) =>
    setMarks((current) => {
      const next = { ...current };
      present.forEach((id) => { if (next[id] === true) delete next[id]; });
      absent.forEach((id) => { if (next[id] === false) delete next[id]; });
      return next;
    });

  return {
    isPresent: (person: RosterPerson) => marks[person.id] ?? person.present,
    mark: (id: number, present: boolean) => setMarks((current) => ({ ...current, [id]: present })),
    settle,
    present: changes.filter(({ id }) => marks[id]).map(({ id }) => id),
    absent: changes.filter(({ id }) => !marks[id]).map(({ id }) => id),
    count: changes.length,
  };
}
