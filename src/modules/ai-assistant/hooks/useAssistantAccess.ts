import { useAuth } from "@/context/auth-context";
import { useAiStatus } from "@/modules/ai/hooks/useAiQueries";

/** The assistant is for system users, and only once AI is configured. */
export function useAssistantAccess() {
  const { user } = useAuth();
  const isSystem = Boolean(user?.is_system);
  const { data: status, isLoading } = useAiStatus(isSystem);

  return {
    isSystem,
    isReady: Boolean(status?.features.assistant),
    isLoading,
  };
}
