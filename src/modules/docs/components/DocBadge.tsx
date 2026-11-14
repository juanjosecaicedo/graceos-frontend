'use client';

import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/context/i18n-context';
import { cn } from '@/lib/utils';

export type DocStatus = 'estable' | 'beta' | 'proximamente';

interface DocBadgeProps {
  status: DocStatus;
  className?: string;
}

const STATUS_STYLES: Record<DocStatus, string> = {
  estable:
    'border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/20 dark:text-emerald-200',
  beta:
    'border-amber-500/30 bg-amber-500/15 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/20 dark:text-amber-200',
  proximamente:
    'border-border bg-muted text-muted-foreground',
};

export function DocBadge({ status, className }: DocBadgeProps) {
  const { t } = useTranslation();

  return (
    <Badge
      variant="outline"
      className={cn('font-medium', STATUS_STYLES[status], className)}
    >
      {t(`docs.badge.${status}`)}
    </Badge>
  );
}
