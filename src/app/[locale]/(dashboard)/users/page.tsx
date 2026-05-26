import UsersContent from "@/modules/users/components/users-content"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function UsersPage() {
  return (
    <ProtectedRoute requiredPermissions={["view_users"]}>
      <UsersContent />
    </ProtectedRoute>
  )
}
