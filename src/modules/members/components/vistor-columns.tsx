"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Mail, Phone } from "lucide-react"
import { MemberResource } from "@/modules/members/types/members"
import type { TFunction } from "@/context/i18n-context"

const getGenderLabel = (gender: string | null, t: TFunction) => {
    if (!gender) return "—"
    const map: Record<string, string> = {
        male: t("members.form_fields.personal.gender_male"),
        female: t("members.form_fields.personal.gender_female"),
        other: t("members.form_fields.personal.gender_other"),
    }
    return map[gender] ?? gender
}

const getMaritalLabel = (status: string | null, t: TFunction) => {
    if (!status) return "—"
    const map: Record<string, string> = {
        single: t("members.form_fields.personal.marital_single"),
        married: t("members.form_fields.personal.marital_married"),
        divorced: t("members.form_fields.personal.marital_divorced"),
        widowed: t("members.form_fields.personal.marital_widowed"),
    }
    return map[status] ?? status
}

export const getVisitorColumns = (t: TFunction): ColumnDef<MemberResource>[] => [
    {
        accessorKey: "attributes.full_name",
        header: t("members.visitors.columns.visitor"),
        cell: ({ row }) => {
            const attrs = row.original.attributes
            return (
                <div className="flex items-center space-x-3">
                    <Avatar>
                        <AvatarFallback style={{ backgroundColor: attrs.color || "#94a3b8" }}>
                            {attrs.first_name?.[0]}
                            {attrs.last_name?.[0]}
                        </AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-nowrap">{attrs.full_name}</span>
                </div>
            )
        },
    },
    {
        accessorKey: "attributes.email",
        header: t("members.visitors.columns.email"),
        cell: ({ row }) => {
            const email = row.original.attributes.email
            return email ? (
                <div className="flex items-center gap-1 text-sm text-nowrap">
                    <Mail className="h-3 w-3 text-muted-foreground" />
                    {email}
                </div>
            ) : (
                <span className="text-muted-foreground">—</span>
            )
        },
    },
    {
        accessorKey: "attributes.phone",
        header: t("members.visitors.columns.phone"),
        cell: ({ row }) => {
            const phone = row.original.attributes.phone
            return phone ? (
                <div className="flex items-center gap-1 text-sm">
                    <Phone className="h-3 w-3 text-muted-foreground" />
                    {phone}
                </div>
            ) : (
                <span className="text-muted-foreground">—</span>
            )
        },
    },
    {
        accessorKey: "attributes.gender",
        header: t("members.visitors.columns.gender"),
        cell: ({ row }) => (
            <span className="text-sm">{getGenderLabel(row.original.attributes.gender, t)}</span>
        ),
    },
    {
        accessorKey: "attributes.marital_status",
        header: t("members.visitors.columns.marital_status"),
        cell: ({ row }) => (
            <span className="text-sm">{getMaritalLabel(row.original.attributes.marital_status, t)}</span>
        ),
    },
    {
        accessorKey: "attributes.visit_date",
        header: t("members.visitors.columns.visit_date"),
        cell: ({ row }) => {
            const date = row.original.attributes.membership_date
            return (
                <span className="text-sm text-muted-foreground text-nowrap">
                    {date}
                </span>
            )
        },
    },
]
