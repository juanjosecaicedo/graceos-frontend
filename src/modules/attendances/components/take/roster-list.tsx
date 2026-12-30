"use client";

import { Checkbox } from "@/components/ui/checkbox";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import type { RosterPerson } from "../../types/gatherings";

export function RosterList({ people, isPresent, onMark, canMark, canUnmark }: {
  people: RosterPerson[];
  isPresent: (person: RosterPerson) => boolean;
  onMark: (id: number, present: boolean) => void;
  canMark: boolean;
  canUnmark: boolean;
}) {
  const { t } = useTranslation();

  return (
    <ul className="divide-y overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      {people.map((person) => (
        <li key={person.id} className="[contain-intrinsic-size:auto_60px] [content-visibility:auto]">
          <label className="flex min-h-15 cursor-pointer items-center gap-3.5 px-4 has-data-checked:bg-primary/10 has-disabled:cursor-default dark:has-data-checked:bg-primary/30">
            <UserAvatar name={person.name} color={person.color} avatar={person.avatar_url} className="size-9.5" aria-hidden="true" />
            <span className="min-w-0 flex-1 py-2">
              <span className="font-semibold">{person.name}</span>
              {person.is_visitor && <span className="block text-muted-foreground">{t("attendances.take.visitor")}</span>}
            </span>
            <Checkbox
              className="size-6 rounded-md border-muted-foreground/70 [&_svg]:size-4.5!"
              checked={isPresent(person)}
              // Quien ya estaba registrado solo se quita con permiso para eliminar.
              disabled={person.present ? !canUnmark : !canMark}
              onCheckedChange={(checked) => onMark(person.id, checked === true)}
            />
          </label>
        </li>
      ))}
    </ul>
  );
}
