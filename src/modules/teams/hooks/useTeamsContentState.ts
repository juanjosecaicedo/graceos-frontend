import { useState, useMemo } from "react";
import { useTranslation } from "@/context/i18n-context";
import { useTeams } from "@/modules/teams/hooks/useTeamsQueries";
import { useTeamsMutations } from "@/modules/teams/hooks/useTeamsMutations";
import { getTeamColumns } from "@/modules/teams/components/team-columns";
import type {
  Filters,
  TeamMember,
  TeamAttributes,
  CreateTeamData,
  UpdateTeamData,
} from "@/modules/teams/types";
import type { ApiResource } from "@/types/Api";

type Team = ApiResource<TeamAttributes>;

interface MemberDialogState {
  open: boolean;
  teamId: number | null;
  churchId: number | null;
  members: TeamMember[];
}

const INITIAL_MEMBER_DIALOG: MemberDialogState = {
  open: false,
  teamId: null,
  churchId: null,
  members: [],
};

export const useTeamsContentState = () => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<Filters>({ page: 1, per_page: 10 });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [memberDialog, setMemberDialog] = useState<MemberDialogState>(INITIAL_MEMBER_DIALOG);

  const { data, isLoading } = useTeams(filters);
  const { create, update, destroy, isLoading: isMutating } = useTeamsMutations();

  const teams: Team[] = data?.data ?? [];
  const totalItems = data?.meta?.total ?? 0;

  const columns = useMemo(
    () =>
      getTeamColumns({
        t,
        onManageMembers: (teamId, churchId, members) =>
          setMemberDialog({ open: true, teamId, churchId, members }),
      }),
    [t],
  );

  const handleCreate = async (formData: CreateTeamData) => {
    await create.mutateAsync(formData);
    setIsFormOpen(false);
  };

  const handleUpdate = async (formData: CreateTeamData) => {
    if (!selectedTeam) return;
    await update.mutateAsync({ id: selectedTeam.id, ...formData } as UpdateTeamData);
    setIsFormOpen(false);
    setSelectedTeam(null);
  };

  const handleEdit = (team: Team) => {
    setSelectedTeam(team);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(String(id));
  };

  const handleDialogClose = () => {
    setIsFormOpen(false);
    setSelectedTeam(null);
  };

  return {
    t, filters, setFilters, isFormOpen, setIsFormOpen, selectedTeam, setSelectedTeam,
    memberDialog, setMemberDialog, INITIAL_MEMBER_DIALOG, teams, totalItems,
    isLoading: isLoading || isMutating, isSubmitting: create.isPending || update.isPending,
    columns, handleCreate, handleUpdate, handleEdit, handleDelete, handleDialogClose,
  };
};

