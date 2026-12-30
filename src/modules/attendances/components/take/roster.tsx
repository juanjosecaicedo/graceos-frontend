"use client";

import { useState } from "react";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useRosterMarks } from "../../hooks/useRosterMarks";
import { useRosterMutations } from "../../hooks/useRosterMutations";
import type { Gathering, GatheringRef, RosterPerson } from "../../types/gatherings";
import { normalizeText, refKey } from "../../utils/gatherings";
import { FilterButtons } from "../filter-buttons";
import { NoMatch } from "./no-match";
import { RosterList } from "./roster-list";
import { RosterSearch } from "./roster-search";
import { SaveBar } from "./save-bar";
import { TakeHeader } from "./take-header";

const VIEWS = ["all", "present", "unmarked"] as const;

export function Roster({ gatheringRef, gathering, people, openScanner }: {
  gatheringRef: GatheringRef;
  gathering: Gathering;
  people: RosterPerson[];
  openScanner: boolean;
}) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<(typeof VIEWS)[number]>("all");
  const marks = useRosterMarks(refKey(gatheringRef), people);
  const { save } = useRosterMutations(gatheringRef);

  const isOpen = gathering.status !== "upcoming" && gathering.status !== "cancelled";
  const canMark = isOpen && hasPermission(PERMISSIONS.ATTENDANCE.CREATE);
  const canUnmark = hasPermission(PERMISSIONS.ATTENDANCE.DELETE);
  const presentCount = people.filter(marks.isPresent).length;
  const words = normalizeText(search).split(/\s+/).filter(Boolean);
  const shown = people.filter((person) =>
    (view === "all" || marks.isPresent(person) === (view === "present"))
    && words.every((word) => normalizeText(person.name).includes(word)));

  const handleSave = () => {
    const { present, absent } = marks;
    save.mutate({ ...gatheringRef, present, absent }, { onSuccess: () => marks.settle(present, absent) });
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 text-sm">
      <TakeHeader gathering={gathering} />
      <RosterSearch gatheringRef={gatheringRef} value={search} onChange={setSearch} canScan={canMark} openScanner={openScanner} />
      <FilterButtons
        label={t("attendances.take.filter")}
        options={VIEWS.map((value) => ({ value, label: t(`attendances.take.views.${value}`) }))}
        value={view}
        onChange={setView}
      />
      {shown.length > 0 && (
        <RosterList people={shown} isPresent={marks.isPresent} onMark={marks.mark} canMark={canMark} canUnmark={canUnmark} />
      )}
      {shown.length === 0 && (
        <NoMatch
          search={search}
          gathering={gathering}
          canRegister={canMark}
          onRegistered={(id) => { marks.mark(id, true); setSearch(""); }}
        />
      )}
      {(canMark || canUnmark) && (
        <SaveBar present={presentCount} changes={marks.count} isSaving={save.isPending} onSave={handleSave} />
      )}
    </div>
  );
}
