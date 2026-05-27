import { ProtectedRoute } from "@/components/auth/protected-route"
import TeamsContent from "@/modules/teams/components/teams-content"

export default function TeamsPage() {
  return (
    <ProtectedRoute requiredPermissions={['view_teams']}>
      <TeamsContent />
    </ProtectedRoute>
  )
}
