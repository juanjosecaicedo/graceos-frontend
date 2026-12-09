"use client";

import { Search } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useTranslation } from "@/context/i18n-context";
import { TeamLeaderFilter } from "../team-leader-filter";

interface Props {
  search: string;
  onSearch: (value: string) => void;
  onlyLeaders: boolean;
  onOnlyLeaders: (value: boolean) => void;
}

export function TeamRosterToolbar({ search, onSearch, onlyLeaders, onOnlyLeaders }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap items-center gap-3 px-5 py-3">
      <InputGroup className="max-w-xs">
        <InputGroupAddon><Search /></InputGroupAddon>
        <InputGroupInput
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={t("teams.roster.search")}
          aria-label={t("teams.roster.search")}
        />
      </InputGroup>
      <TeamLeaderFilter
        value={onlyLeaders}
        onChange={onOnlyLeaders}
        allLabel={t("teams.roster.filter_all")}
        onlyLabel={t("teams.roster.filter_leaders")}
        ariaLabel={t("teams.roster.filter_label")}
      />
    </div>
  );
}
