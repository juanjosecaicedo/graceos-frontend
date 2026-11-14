"use client";

import { PermissionGuard } from "@/components/auth/permission-guard";
import { FloatingDocsButton } from "@/modules/docs/components/FloatingDocsButton";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useTranslation } from "@/context/i18n-context";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function LayoutPage({
  children,
  toolbar,
  permission_view,
  allowSystem = false,
  title = "",
  description = "",
  backUrl = undefined,
  docsUrl = undefined,
  breadcrumbs = [],
}: {
  children: React.ReactNode;
  toolbar?: React.ReactNode;
  permission_view: string;
  allowSystem?: boolean;
  title?: string;
  description?: string;
  backUrl?: string;
  docsUrl?: string;
  breadcrumbs: {
    label: string;
    href?: string;
  }[];
}) {
  const { setBreadcrumbs } = useBreadcrumbs();

  useEffect(() => {
    setBreadcrumbs(breadcrumbs);
    // JSON.stringify evita re-renders por cambio de referencia del array
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(breadcrumbs)]);

  return (
    <PermissionGuard permissions={[permission_view]} allowSystem={allowSystem}>
      <div className="min-w-0 space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            {backUrl && <ButtonBack backUrl={backUrl} />}
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
              <p className="text-muted-foreground">{description}</p>
            </div>
          </div>
          {toolbar}
        </div>
        {children}
      </div>
      {docsUrl && <FloatingDocsButton docsUrl={docsUrl} />}
    </PermissionGuard>
  );
}

function ButtonBack({ backUrl }: { backUrl: string }) {
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push(backUrl)}
          className="mr-2"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{t("common.go_back")}</TooltipContent>
    </Tooltip>
  );
}
