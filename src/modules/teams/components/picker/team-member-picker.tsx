"use client";

import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useTranslation } from "@/context/i18n-context";
import { useTeamMemberPicker } from "@/modules/teams/hooks/useTeamMemberPicker";
import { pluralKey } from "@/modules/teams/utils/team-member";
import { TeamMemberPickerChips } from "./team-member-picker-chips";
import { TeamMemberPickerList } from "./team-member-picker-list";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamId: string;
  teamName: string;
  churchId?: number;
  churchName?: string;
}

export function TeamMemberPicker({ open, onOpenChange, teamId, teamName, churchId, churchName }: Props) {
  const { t } = useTranslation();
  const { loadMoreRef, ...p } = useTeamMemberPicker({ teamId, churchId, open, onDone: () => onOpenChange(false) });
  const count = p.selected.length;
  const close = (value: boolean) => { if (!value) p.reset(); onOpenChange(value); };
  const label = count === 0 ? t("teams.picker.submit")
    : t(pluralKey(p.asLeaders ? "teams.picker.submit_leaders" : "teams.picker.submit_members", count), { count });

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="flex max-h-[min(780px,90vh)] flex-col gap-4 sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>{t("teams.picker.title")}</DialogTitle>
          <DialogDescription>{t("teams.picker.description", { team: teamName, church: churchName ?? "" })}</DialogDescription>
        </DialogHeader>
        <InputGroup>
          <InputGroupAddon><Search /></InputGroupAddon>
          <InputGroupInput
            autoFocus
            value={p.search}
            onChange={(e) => p.setSearch(e.target.value)}
            placeholder={t("teams.picker.search")}
            aria-label={t("teams.picker.search")}
          />
        </InputGroup>
        <TeamMemberPickerChips selected={p.selected} onRemove={p.toggle} />
        <div className="-mx-2 min-h-[240px] flex-1 overflow-y-auto border-t">
          <TeamMemberPickerList {...p} loadMoreRef={loadMoreRef} onToggle={p.toggle} />
        </div>
        <DialogFooter className="items-center gap-3 sm:justify-between">
          <Label className="flex items-center gap-2 font-normal">
            <Checkbox checked={p.asLeaders} onCheckedChange={(v) => p.setAsLeaders(v === true)} />
            {t("teams.picker.as_leaders")}
          </Label>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => close(false)}>{t("teams.form.cancel")}</Button>
            <Button onClick={p.submit} disabled={!count || p.isSaving}>
              {p.isSaving && <Spinner data-icon="inline-start" />}
              {label}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
