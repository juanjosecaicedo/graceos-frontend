"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Calendar, CalendarClock, Droplet, HeartHandshake, IdCard, Phone, Sparkles, User, Users } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { getAcronym } from "@/lib/utils";
import type { DocumentTypes, MemberAttributes } from "@/modules/members/types/members";
import { MemberInfoRow } from "./member-detail-sidebar";
import { MemberFamilyPreferencesTab } from "./member-family-preferences-tab";
import { formatLongDate, getDocumentTypeLabel, getEmergencyContact, getGenderLabel, getLevelLabel, getMaritalLabel, prettifyTag, toTagList } from "../utils/memberDetailHelpers";

export function MemberDetailTabs({ memberId, attrs }: { memberId: string; attrs: MemberAttributes }) {
  const { t, locale } = useTranslation();
  const documentLabel = attrs.document_type
    ? `${getAcronym(attrs.document_type as DocumentTypes) ?? getDocumentTypeLabel(attrs.document_type, t)}: ${attrs.document_number ?? "—"}`
    : null;
  const skills = toTagList(attrs.skills);
  const availability = toTagList(attrs.availability);
  const emergency = getEmergencyContact(attrs.emergency_contact);

  return (
    <div className="lg:col-span-2">
      <Tabs defaultValue="profile">
        <TabsList className="mb-4">
          <TabsTrigger value="profile" className="gap-1.5"><User className="h-3.5 w-3.5" />{t("members.detail.tab_profile")}</TabsTrigger>
          <TabsTrigger value="ministerial" className="gap-1.5"><Droplet className="h-3.5 w-3.5" />{t("members.detail.tab_ministerial")}</TabsTrigger>
          <TabsTrigger value="family" className="gap-1.5"><Users className="h-3.5 w-3.5" />{t("members.detail.tab_family")}</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><IdCard className="h-4 w-4" />{t("members.detail.personal_info")}</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MemberInfoRow icon={<IdCard className="h-4 w-4" />} label={t("members.detail.document")} value={documentLabel} />
              <MemberInfoRow icon={<Calendar className="h-4 w-4" />} label={t("members.detail.birth_date")} value={formatLongDate(attrs.birth_date, locale)} />
              <MemberInfoRow icon={<User className="h-4 w-4" />} label={t("members.detail.gender")} value={attrs.gender ? getGenderLabel(attrs.gender, t) : null} />
              <MemberInfoRow icon={<Users className="h-4 w-4" />} label={t("members.detail.marital_status")} value={attrs.marital_status ? getMaritalLabel(attrs.marital_status, t) : null} />
            </CardContent>
          </Card>
          {emergency && (emergency.name || emergency.phone) && (
            <Card>
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><HeartHandshake className="h-4 w-4" />{t("members.detail.emergency_contact")}</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <MemberInfoRow icon={<User className="h-4 w-4" />} label={t("members.detail.name")} value={emergency.name} />
                <MemberInfoRow icon={<Phone className="h-4 w-4" />} label={t("members.detail.phone")} value={emergency.phone} />
                <MemberInfoRow icon={<Users className="h-4 w-4" />} label={t("members.detail.relationship")} value={emergency.relationship} />
              </CardContent>
            </Card>
          )}
          {attrs.notes && (
            <Card>
              <CardHeader><CardTitle className="text-base">{t("members.detail.notes")}</CardTitle></CardHeader>
              <CardContent><p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{attrs.notes}</p></CardContent>
            </Card>
          )}
          <Card>
            <CardHeader><CardTitle className="text-base">{t("members.detail.record")}</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <MemberInfoRow icon={<Calendar className="h-4 w-4" />} label={t("members.detail.created")} value={attrs.created_at} />
              <MemberInfoRow icon={<Calendar className="h-4 w-4" />} label={t("members.detail.updated")} value={attrs.updated_at} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="ministerial" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Droplet className="h-4 w-4" />{t("members.detail.ministerial_info")}</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MemberInfoRow icon={<Sparkles className="h-4 w-4" />} label={t("members.detail.spiritual_level")} value={getLevelLabel(attrs.spiritual_level, t)} />
              <MemberInfoRow icon={<Droplet className="h-4 w-4" />} label={t("members.detail.baptized")} value={attrs.baptized ? t("members.columns.baptized") : t("members.columns.not_baptized")} />
              {attrs.baptized && <MemberInfoRow icon={<Calendar className="h-4 w-4" />} label={t("members.detail.baptism_date")} value={formatLongDate(attrs.baptism_date, locale)} />}
              {attrs.made_decision && <MemberInfoRow icon={<Calendar className="h-4 w-4" />} label={t("members.detail.decision_date")} value={formatLongDate(attrs.decision_date, locale) ?? t("common.yes")} />}
              <MemberInfoRow icon={<Building2 className="h-4 w-4" />} label={t("members.columns.pastor")} value={attrs.is_pastor ? t("members.columns.pastor") : t("members.columns.only_member")} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><CalendarClock className="h-4 w-4" />{t("members.detail.skills_availability")}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-2">{t("members.detail.skills")}</p>
                {skills.length > 0 ? <div className="flex flex-wrap gap-1.5">{skills.map((s) => <Badge key={s} variant="secondary">{prettifyTag(s)}</Badge>)}</div> : <p className="text-sm text-muted-foreground">{t("members.detail.no_skills")}</p>}
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-2">{t("members.detail.availability")}</p>
                {availability.length > 0 ? <div className="flex flex-wrap gap-1.5">{availability.map((s) => <Badge key={s} variant="outline">{prettifyTag(s)}</Badge>)}</div> : <p className="text-sm text-muted-foreground">{t("members.detail.no_availability")}</p>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="family">
          <MemberFamilyPreferencesTab memberId={memberId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
