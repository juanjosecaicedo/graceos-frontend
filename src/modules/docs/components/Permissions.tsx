'use client';

import { ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/context/i18n-context';
import { cn } from '@/lib/utils';

interface PermissionsProps {
  roles?: string[];
  permissions?: string[];
  className?: string;
}

export function Permissions({
  roles = [],
  permissions = [],
  className,
}: PermissionsProps) {
  const { t } = useTranslation();
  const safeRoles = Array.isArray(roles) ? roles : [];
  const safePermissions = Array.isArray(permissions) ? permissions : [];

  return (
    <div
      className={cn(
        'my-6 rounded-lg border border-border bg-muted/30 p-4 text-sm',
        className
      )}
    >
      <div className="flex items-center gap-2 font-semibold text-foreground">
        <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
        <span>{t('docs.permissions.title')}</span>
      </div>

      <div className="mt-3 space-y-2.5">
        {safeRoles.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {t('docs.permissions.roles_label')}:
            </span>
            {safeRoles.map((role) => (
              <Badge key={role} variant="secondary">
                {role}
              </Badge>
            ))}
          </div>
        )}

        {safePermissions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {t('docs.permissions.codes_label')}:
            </span>
            {safePermissions.map((code) => (
              <Badge key={code} variant="outline" className="font-mono text-[11px]">
                {code}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
