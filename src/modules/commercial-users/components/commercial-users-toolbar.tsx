import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { ShoppingBagIcon } from "lucide-react";
import { SiigoImportDialog } from "./siigo-import-dialog";
import { TFunction } from "@/context/i18n-context";

interface Props {
  onNew: () => void;
  t: TFunction;
}

export function CommercialUsersToolbar({ onNew, t }: Props) {
  return (
    <div className="flex gap-2">
      <PermissionGuard permissions={["create_commercial_users"]}>
        <Button onClick={onNew}>
          <ShoppingBagIcon className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("commercial_users.btn_new")}
        </Button>
      </PermissionGuard>
      <SiigoImportDialog />
    </div>
  );
}

