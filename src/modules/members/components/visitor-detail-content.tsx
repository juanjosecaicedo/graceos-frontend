"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Mail, Phone, MapPin, Calendar, Trash2, PhoneCall, MessageCircle, Home, AtSign, Users } from "lucide-react"
import { useMember } from "@/modules/members/hooks/useMembersQueries"
import { useVisitorFollowUps } from "@/modules/members/hooks/useVisitorFollowUpsQueries"
import { useVisitorFollowUpsMutations } from "@/modules/members/hooks/useVisitorFollowUpsMutations"
import { VisitorFollowUpCreateForm } from "@/modules/members/components/visitor-follow-up-create-form"
import { useTranslation } from "@/context/i18n-context"
import { FollowUpMethod, FollowUpOutcome } from "@/modules/members/types/members"

interface Props {
  memberId: string
}

const methodIcons: Record<FollowUpMethod, React.ReactNode> = {
  phone_call: <PhoneCall className="h-3.5 w-3.5" />,
  whatsapp: <MessageCircle className="h-3.5 w-3.5" />,
  visit: <Home className="h-3.5 w-3.5" />,
  email: <AtSign className="h-3.5 w-3.5" />,
  in_person: <Users className="h-3.5 w-3.5" />,
}

const outcomeVariants: Record<FollowUpOutcome, "default" | "secondary" | "destructive" | "outline"> = {
  no_answer: "outline",
  interested: "default",
  not_interested: "destructive",
  will_return: "secondary",
  converted: "default",
}

export default function VisitorDetailContent({ memberId }: Props) {
  const { t } = useTranslation()
  const { data: memberData, isLoading: memberLoading } = useMember(memberId)
  const { data: followUpsData, isLoading: followUpsLoading } = useVisitorFollowUps(memberId)
  const { destroy } = useVisitorFollowUpsMutations(memberId)

  const member = memberData?.data
  const followUps = followUpsData?.data ?? []

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Visitor info card */}
      <div className="lg:col-span-1 space-y-4">
        <Card>
          <CardContent className="pt-6">
            {memberLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-16 rounded-full mx-auto" />
                <Skeleton className="h-5 w-3/4 mx-auto" />
                <Skeleton className="h-4 w-1/2 mx-auto" />
              </div>
            ) : member ? (
              <div className="flex flex-col items-center text-center gap-3">
                <Avatar className="h-16 w-16">
                  <AvatarFallback
                    className="text-xl"
                    style={{ backgroundColor: member.attributes.color || "#94a3b8" }}
                  >
                    {member.attributes.first_name?.[0]}
                    {member.attributes.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-lg">{member.attributes.full_name}</p>
                  <Badge variant="secondary" className="mt-1">
                    {t("members.visitors.title").replace(/s$/, "")}
                  </Badge>
                </div>
                <Separator />
                <div className="w-full space-y-2 text-sm text-left">
                  {member.attributes.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-4 w-4 shrink-0" />
                      <span className="truncate">{member.attributes.email}</span>
                    </div>
                  )}
                  {member.attributes.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4 shrink-0" />
                      <span>{member.attributes.phone}</span>
                    </div>
                  )}
                  {member.attributes.address && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span>{member.attributes.address}</span>
                    </div>
                  )}
                  {member.attributes.membership_date && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4 shrink-0" />
                      <span>{member.attributes.membership_date}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <VisitorFollowUpCreateForm memberId={memberId} />
      </div>

      {/* Follow-ups list */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{t("members.visitors.follow_ups.title")}</span>
              <Badge variant="outline">{followUps.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {followUpsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : followUps.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                {t("members.visitors.follow_ups.messages.empty")}
              </p>
            ) : (
              <div className="space-y-3">
                {followUps.map((followUp) => {
                  const attrs = followUp.attributes
                  return (
                    <div
                      key={followUp.id}
                      className="border rounded-lg p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5 text-sm font-medium">
                            {methodIcons[attrs.method]}
                            <span>{t(`members.visitors.follow_ups.method.${attrs.method}`)}</span>
                          </div>
                          <Badge variant={outcomeVariants[attrs.outcome]}>
                            {t(`members.visitors.follow_ups.outcome.${attrs.outcome}`)}
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                          onClick={() => destroy.mutate(followUp.id)}
                          disabled={destroy.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{attrs.followup_date}</span>
                        </div>
                        {attrs.next_followup_date && (
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{t("members.visitors.follow_ups.next")}: {attrs.next_followup_date}</span>
                          </div>
                        )}
                      </div>

                      {attrs.notes && (
                        <p className="text-sm text-muted-foreground">{attrs.notes}</p>
                      )}

                      <p className="text-xs text-muted-foreground">{attrs.created_at}</p>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
