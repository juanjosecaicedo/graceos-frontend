"use client";

import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "@/context/i18n-context";
import type { SpiritualTrackingResource } from "../types";
import { hasRecords, PARTICIPATION_CRITERIA } from "../utils/criteria";
import { LevelText } from "./level-text";
import { MemberCell } from "./member-cell";
import { ParticipationMeter } from "./participation-meter";

interface TrackingColumnsOptions {
  t: TFunction;
  isCompact: boolean;
  selectedId?: string;
  onSelect: (member: SpiritualTrackingResource) => void;
}

export function getTrackingColumns({ t, isCompact, selectedId, onSelect }: TrackingColumnsOptions): ColumnDef<SpiritualTrackingResource>[] {
  const member: ColumnDef<SpiritualTrackingResource> = {
    id: "member",
    header: t("spiritual_tracking_page.columns.member"),
    size: 280,
    cell: ({ row }) => (
      <MemberCell member={row.original} isSelected={row.original.id === selectedId} onSelect={onSelect} showLevel={isCompact} />
    ),
  };
  if (isCompact) return [member];

  return [
    member,
    {
      id: "level",
      header: t("spiritual_tracking_page.columns.level"),
      size: 140,
      cell: ({ row }) => <LevelText level={row.original.attributes.spiritual_level} />,
    },
    {
      id: "participates_in",
      header: t("spiritual_tracking_page.columns.participates_in"),
      size: 190,
      cell: ({ row }) => {
        const names = PARTICIPATION_CRITERIA
          .filter(({ key }) => hasRecords(row.original.attributes, key))
          .map(({ key }) => t(`spiritual_tracking_page.breakdown.${key}`));
        return names.length > 0
          ? <span className="whitespace-normal">{names.join(", ")}</span>
          : <span className="text-muted-foreground">{t("spiritual_tracking_page.participation.no_records")}</span>;
      },
    },
    {
      id: "participation",
      header: t("spiritual_tracking_page.columns.participation"),
      size: 190,
      cell: ({ row }) => <ParticipationMeter value={row.original.attributes.participation_score} />,
    },
  ];
}
