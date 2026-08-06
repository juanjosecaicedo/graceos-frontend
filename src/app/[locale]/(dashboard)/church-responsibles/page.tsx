'use client'

import { PERMISSIONS } from '@/lib/permissions'
import { LayoutPage } from '@/app/[locale]/(dashboard)/layoutPage'
import { useTranslation } from '@/context/i18n-context'
import ChurchResponsiblesContent from '@/modules/churches/components/church-responsibles-content'

export default function ChurchResponsiblesPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.CHURCHES.VIEW}
      breadcrumbs={[{ label: t('churches.responsibles.page.breadcrumbs') }]}
      title={t('churches.responsibles.page.title')}
      description={t('churches.responsibles.page.description')}
    >
      <ChurchResponsiblesContent />
    </LayoutPage>
  )
}
