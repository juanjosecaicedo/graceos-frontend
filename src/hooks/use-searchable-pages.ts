import { navigationItems } from "@/components/navigation-items"
import { useAuth } from "@/context/auth-context"
import { useTranslation } from "@/context/i18n-context"

/** Páginas del menú lateral que el usuario puede abrir. */
export function useSearchablePages() {
  const { t } = useTranslation()
  const { user, hasAnyPermission } = useAuth()
  const canSee = (item: { permissions?: string[]; allowSystem?: boolean }) =>
    !item.permissions?.length || (item.allowSystem && user?.is_system) || hasAnyPermission(item.permissions)

  return navigationItems.flatMap((section) =>
    section.items.flatMap((item) => {
      if (item.items?.length) {
        return item.items.filter(canSee).map((sub) => ({
          url: sub.url,
          title: `${t(item.title)} › ${t(sub.title)}`,
          icon: item.icon,
        }))
      }
      return item.url && canSee(item) ? [{ url: item.url, title: t(item.title), icon: item.icon }] : []
    }),
  )
}
