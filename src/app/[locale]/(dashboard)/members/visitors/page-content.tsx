'use client'

import { useTranslation } from "@/context/i18n-context"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import VisitorsContent from "@/modules/members/components/visitors-conetent"

export default function VisitorsPage() {
    const { t } = useTranslation()
    return (
        <LayoutPage
            breadcrumbs={[
                { label: t('members.title') },
                { label: t('members.visitors.title') },
            ]}
            permission_view={'view_members'}
            title={t("members.visitors.title")}
            description={t("members.visitors.description")}
        >
            <VisitorsContent />
        </LayoutPage>
    )
}