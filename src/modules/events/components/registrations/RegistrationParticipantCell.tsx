"use client";

import { Badge } from "@/components/ui/badge";
import UserAvatar from "@/components/user-avatar";
import { EventRegistration } from "@/modules/events/types";
import { cn } from "cn";

export function RegistrationParticipantCell({
  reg,
  tr,
}: {
  reg: EventRegistration;
  tr: (key: string, fallback: string) => string;
}) {
  const isMember = reg.registrant_type === "member";
  const name =
    isMember && reg.member
      ? `${reg.member.first_name} ${reg.member.last_name}`
      : reg.guest_name || tr("events.registrations.registrant_guest", "Invitado");

  const avatarUrl =
    isMember && reg.member && "avatar" in reg.member
      ? (reg.member.avatar as string | undefined)
      : undefined;
  const color =
    isMember && reg.member && "color" in reg.member
      ? (reg.member.color as string | undefined)
      : undefined;

  return (
    <div className="flex items-center gap-3">
      <UserAvatar name={name} avatar={avatarUrl} color={color} className="size-9 font-semibold text-xs" />
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-xs text-foreground">{name}</span>
          <Badge
            variant="outline"
            className={cn(
              "text-[10px] px-1.5 py-0 uppercase font-mono",
              isMember
                ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
                : "bg-purple-500/10 text-purple-600 border-purple-500/30",
            )}
          >
            {isMember
              ? tr("events.registrations.registrant_member", "Miembro")
              : tr("events.registrations.registrant_guest", "Invitado")}
          </Badge>
        </div>
        {reg.guest_document_id && (
          <span className="text-[11px] font-mono text-muted-foreground">Doc: {reg.guest_document_id}</span>
        )}
      </div>
    </div>
  );
}

export function RegistrationContactCell({
  reg,
  tr,
}: {
  reg: EventRegistration;
  tr: (key: string, fallback: string) => string;
}) {
  const isMember = reg.registrant_type === "member";
  const email = isMember ? reg.member?.email : reg.guest_email;
  const phone = isMember ? reg.member?.phone : reg.guest_phone;

  return (
    <div className="flex flex-col text-xs text-muted-foreground">
      {email && <span className="truncate max-w-[180px]">{email}</span>}
      {phone && <span className="font-mono">{phone}</span>}
      {!email && !phone && <span>{tr("events.registrations.columns.no_contact", "Sin contacto")}</span>}
    </div>
  );
}
