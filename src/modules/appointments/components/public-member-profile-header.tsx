"use client";

import { MemberLookupData } from "@/modules/members/api-client/members";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/user-avatar";
import { Phone, Mail, CreditCard, LogOut } from "lucide-react";

interface Props {
  member: MemberLookupData;
  onLogout: () => void;
  t: (key: string) => string;
}

export function PublicMemberProfileHeader({ member, onLogout, t }: Props) {
  const name = member.full_name || `${member.first_name || ""} ${member.last_name || ""}`.trim();

  return (
    <Card className="border-none shadow-xl bg-background/95 backdrop-blur-md overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-primary via-secondary to-primary" />
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <UserAvatar name={name} color={member.color || undefined} avatar={member.avatar_url ?? undefined} className="h-16 w-16 text-xl shadow-md border-2 border-background" />
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">{name}</h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {member.document_number && (
                  <span className="flex items-center gap-1"><CreditCard className="h-3.5 w-3.5 text-primary" />{member.document_number}</span>
                )}
                {member.email && (
                  <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5 text-primary" />{member.email}</span>
                )}
                {member.phone && (
                  <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-primary" />{member.phone}</span>
                )}
              </div>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onLogout} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 self-end sm:self-center">
            <LogOut className="h-4 w-4 mr-2" />{t("appointments.public.logout")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
