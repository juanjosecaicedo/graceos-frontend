"use client"


import { UseFormReturn } from "react-hook-form"
import { EventFormData } from "@/modules/events/validations"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MultiSelectCombobox } from "@/components/ui/multi-select-combobox"
import {
  useEventDistricts,
  useEventDistrictCoordinators,
  useEventMembers,
  useEventChurches,
  useEventTeams,
  useEventTeamLeaders,
  useEventChurchLeaders,
  useEventShepherds
} from "@/modules/events/hooks/useEvents"

interface NotificationRecipientsFieldProps {
  form: UseFormReturn<EventFormData>
}

export function NotificationRecipientsField({ form }: NotificationRecipientsFieldProps) {
  const selectedOption = form.watch("notificationRecipients.option")

  // Fetch data for all recipient types
  const { data: districts } = useEventDistricts()
  const { data: districtCoordinators } = useEventDistrictCoordinators()
  const { data: members } = useEventMembers()
  const { data: churches } = useEventChurches()
  const { data: teams } = useEventTeams()
  const { data: teamLeaders } = useEventTeamLeaders()
  const { data: churchLeaders } = useEventChurchLeaders()
  const { data: shepherds } = useEventShepherds()

  // Transform data for combobox
  const districtOptions = districts?.data.map((d: any) => ({
    value: d.id,
    label: d.name,
  })) || []

  const districtCoordinatorOptions = districtCoordinators?.data.map((d: any) => ({
    value: d.id,
    label: `${d.firstName} ${d.lastName}`,
    color: d.color
  })) || []

  const memberOptions = members?.data.map((m: any) => ({
    value: m.id,
    label: `${m.firstName} ${m.lastName}`,
    color: m.color
  })) || []

  const churchOptions = churches?.data.map((c: any) => ({
    value: c.id,
    label: c.name,
    color: c.color
  })) || []

  const teamOptions = teams?.data.map((t: any) => ({
    value: t.id,
    label: t.name,
    color: t.color
  })) || []

  const teamLeaderOptions = teamLeaders?.data.map((t: any) => ({
    value: t.id,
    label: `${t.firstName} ${t.lastName}`,
    color: t.color
  })) || []

  const churchLeaderOptions = churchLeaders?.data.map((c: any) => ({
    value: c.id,
    label: `${c.firstName} ${c.lastName}`,
    color: c.color
  })) || []

  const shepherdOptions = shepherds?.data.map((s: any) => ({
    value: s.id,
    label: `${s.firstName} ${s.lastName}`,
    color: s.color
  })) || []

  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="notificationRecipients.option"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Destinatarios de notificación</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar destinatarios" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="local_church">Iglesia local</SelectItem>
                <SelectItem value="districts">Distritos</SelectItem>
                <SelectItem value="district_coordinators">Coordinadores de distrito</SelectItem>
                <SelectItem value="members">Miembros</SelectItem>
                <SelectItem value="churches">Iglesias</SelectItem>
                <SelectItem value="teams">Equipos</SelectItem>
                <SelectItem value="team_leaders">Líderes de equipo</SelectItem>
                <SelectItem value="church_leaders">Líderes de iglesia</SelectItem>
                <SelectItem value="responsible">Responsables</SelectItem>
                <SelectItem value="shepherds">Pastores</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Conditional fields based on selected option */}
      {selectedOption === "districts" && (
        <FormField
          control={form.control}
          name="notificationRecipients.districtIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seleccionar distritos</FormLabel>
              <FormControl>
                <MultiSelectCombobox
                  options={districtOptions}
                  selected={field.value || []}
                  onChange={field.onChange}
                  placeholder="Seleccionar distritos..."
                  emptyMessage="No se encontraron distritos."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selectedOption === "district_coordinators" && (
        <FormField
          control={form.control}
          name="notificationRecipients.districtCoordinatorIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seleccionar coordinadores de distrito</FormLabel>
              <FormControl>
                <MultiSelectCombobox
                  options={districtCoordinatorOptions}
                  selected={field.value || []}
                  onChange={field.onChange}
                  placeholder="Seleccionar coordinadores..."
                  emptyMessage="No se encontraron coordinadores."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selectedOption === "members" && (
        <FormField
          control={form.control}
          name="notificationRecipients.memberIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seleccionar miembros</FormLabel>
              <FormControl>
                <MultiSelectCombobox
                  options={memberOptions}
                  selected={field.value || []}
                  onChange={field.onChange}
                  placeholder="Seleccionar miembros..."
                  emptyMessage="No se encontraron miembros."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selectedOption === "churches" && (
        <FormField
          control={form.control}
          name="notificationRecipients.churchIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seleccionar iglesias</FormLabel>
              <FormControl>
                <MultiSelectCombobox
                  options={churchOptions}
                  selected={field.value || []}
                  onChange={field.onChange}
                  placeholder="Seleccionar iglesias..."
                  emptyMessage="No se encontraron iglesias."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selectedOption === "teams" && (
        <FormField
          control={form.control}
          name="notificationRecipients.teamIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seleccionar equipos</FormLabel>
              <FormControl>
                <MultiSelectCombobox
                  options={teamOptions}
                  selected={field.value || []}
                  onChange={field.onChange}
                  placeholder="Seleccionar equipos..."
                  emptyMessage="No se encontraron equipos."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selectedOption === "team_leaders" && (
        <FormField
          control={form.control}
          name="notificationRecipients.teamLeaderIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seleccionar líderes de equipo</FormLabel>
              <FormControl>
                <MultiSelectCombobox
                  options={teamLeaderOptions}
                  selected={field.value || []}
                  onChange={field.onChange}
                  placeholder="Seleccionar líderes..."
                  emptyMessage="No se encontraron líderes de equipo."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selectedOption === "church_leaders" && (
        <FormField
          control={form.control}
          name="notificationRecipients.churchLeaderIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seleccionar líderes de iglesia</FormLabel>
              <FormControl>
                <MultiSelectCombobox
                  options={churchLeaderOptions}
                  selected={field.value || []}
                  onChange={field.onChange}
                  placeholder="Seleccionar líderes..."
                  emptyMessage="No se encontraron líderes de iglesia."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selectedOption === "responsible" && (
        <FormField
          control={form.control}
          name="notificationRecipients.responsibleIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seleccionar responsables</FormLabel>
              <FormControl>
                <MultiSelectCombobox
                  options={churchLeaderOptions}
                  selected={field.value || []}
                  onChange={field.onChange}
                  placeholder="Seleccionar responsables..."
                  emptyMessage="No se encontraron responsables."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selectedOption === "shepherds" && (
        <FormField
          control={form.control}
          name="notificationRecipients.shepherdIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seleccionar pastores</FormLabel>
              <FormControl>
                <MultiSelectCombobox
                  options={shepherdOptions}
                  selected={field.value || []}
                  onChange={field.onChange}
                  placeholder="Seleccionar pastores..."
                  emptyMessage="No se encontraron pastores."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </div>
  )
}
