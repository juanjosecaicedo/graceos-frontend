'use client'

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, Loader2 } from "lucide-react"
import { AttendanceResource, BulkCreateData, UpdateData } from "@/modules/attendances/types"
import { MemberResource } from "@/modules/members/types/members"
import { ServiceResource } from "@/modules/services/types"
import { EventResource } from "@/modules/events/types"

interface AttendanceFormDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onBulkSubmit: (data: BulkCreateData) => Promise<void>
  onUpdateSubmit: (data: UpdateData) => Promise<void>
  selected: AttendanceResource | null
  onReset: () => void
  members: MemberResource[]
  services: ServiceResource[]
  events: EventResource[]
  isSubmitting: boolean
}

export function AttendanceFormDialog({
  isOpen,
  onOpenChange,
  onBulkSubmit,
  onUpdateSubmit,
  selected,
  onReset,
  members,
  services,
  events,
  isSubmitting,
}: AttendanceFormDialogProps) {
  const [attendance_type, set_attendance_type] = useState<'service' | 'event'>('service')
  const [service_id, set_service_id] = useState<string>('')
  const [event_id, set_event_id] = useState<string>('')
  const [member_ids, set_member_ids] = useState<number[]>([])
  const [single_member_id, set_single_member_id] = useState<string>('')

  const is_edit = !!selected

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      set_attendance_type('service')
      set_service_id('')
      set_event_id('')
      set_member_ids([])
      set_single_member_id('')
    } else if (selected) {
      set_attendance_type(selected.attributes.service_id ? 'service' : 'event')
      set_service_id(selected.attributes.service_id?.toString() ?? '')
      set_event_id(selected.attributes.event_id?.toString() ?? '')
      set_single_member_id(selected.attributes.member_id?.toString() ?? '')
    }
    onOpenChange(open)
  }

  const toggleMember = (id: number) => {
    set_member_ids((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    )
  }

  const handleSubmit = async () => {
    if (is_edit) {
      await onUpdateSubmit({
        id: selected!.id,
        member_id: Number(single_member_id),
        service_id: attendance_type === 'service' ? Number(service_id) : null,
        event_id: attendance_type === 'event' ? Number(event_id) : null,
      })
    } else {
      await onBulkSubmit({
        member_ids,
        service_id: attendance_type === 'service' ? Number(service_id) : null,
        event_id: attendance_type === 'event' ? Number(event_id) : null,
      })
    }
  }

  const canSubmit = is_edit
    ? !!single_member_id && (attendance_type === 'service' ? !!service_id : !!event_id)
    : member_ids.length > 0 && (attendance_type === 'service' ? !!service_id : !!event_id)

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          Registrar Asistencia
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[520px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{is_edit ? "Editar Asistencia" : "Registrar Asistencia"}</DialogTitle>
          <DialogDescription>
            {is_edit
              ? "Actualiza los datos de la asistencia."
              : "Selecciona el servicio o evento y los miembros asistentes."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 py-2">
          {/* Tipo */}
          <div className="space-y-1.5">
            <Label>Tipo</Label>
            <Select
              value={attendance_type}
              onValueChange={(val) => {
                set_attendance_type(val as 'service' | 'event')
                set_service_id('')
                set_event_id('')
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="service">Servicio</SelectItem>
                <SelectItem value="event">Evento</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Servicio o Evento */}
          {attendance_type === 'service' ? (
            <div className="space-y-1.5">
              <Label>Servicio</Label>
              <Select value={service_id} onValueChange={set_service_id}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar servicio" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id.toString()}>
                      {s.attributes.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>Evento</Label>
              <Select value={event_id} onValueChange={set_event_id}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar evento" />
                </SelectTrigger>
                <SelectContent>
                  {events.map((e) => (
                    <SelectItem key={e.id} value={e.id.toString()}>
                      {e.attributes.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Miembros */}
          {is_edit ? (
            <div className="space-y-1.5">
              <Label>Miembro</Label>
              <Select value={single_member_id} onValueChange={set_single_member_id}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar miembro" />
                </SelectTrigger>
                <SelectContent>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id.toString()}>
                      {m.attributes.first_name} {m.attributes.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>
                Miembros{" "}
                {member_ids.length > 0 && (
                  <span className="text-muted-foreground text-xs">({member_ids.length} seleccionados)</span>
                )}
              </Label>
              <ScrollArea className="h-56 rounded-md border p-3">
                <div className="space-y-2">
                  {members.map((m) => (
                    <div key={m.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`member-${m.id}`}
                        checked={member_ids.includes(Number(m.id))}
                        onCheckedChange={() => toggleMember(Number(m.id))}
                      />
                      <label
                        htmlFor={`member-${m.id}`}
                        className="text-sm cursor-pointer select-none"
                      >
                        {m.attributes.first_name} {m.attributes.last_name}
                      </label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>

        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit || isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {is_edit ? "Actualizar" : "Registrar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
