import type { Query, QueryClient } from "@tanstack/react-query"
import { dashboardKeys } from "@/modules/dashboard/types/dashboard-keys"

/** Raíces de query keys que no cambian con la sede y no deben recargarse. */
const GLOBAL_ROOTS = new Set([
  "auth", "profile", "notifications", "chat", "roles", "permissions", "users",
  "settings", "settings-page", "districts", "churches", "public-churches",
  "daily-verses", "platform", "income-categories", "expense-categories",
  "donation-categories", "appointment-categories", "backups", "feedbacks",
  "commercial-users", "qr-codes", "siigo", "siigo-identifications", "ai",
])

const isScoped = ({ queryKey }: Query) => {
  const [root, second] = queryKey
  if (root === "dashboard" && second === dashboardKeys.churches()[1]) return false
  return !GLOBAL_ROOTS.has(String(root))
}

/** `reset` y no `invalidate`: no se muestran datos de la sede anterior. */
export function resetChurchQueries(queryClient: QueryClient) {
  void queryClient.cancelQueries({ predicate: isScoped })
  void queryClient.resetQueries({ predicate: isScoped })
}
