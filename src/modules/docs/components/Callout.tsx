'use client';

import type { ReactNode } from 'react';
import {
  AlertTriangle,
  Info,
  Lightbulb,
  OctagonAlert,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from '@/context/i18n-context';
import { cn } from '@/lib/utils';

export type CalloutType = 'info' | 'warning' | 'danger' | 'tip' | 'important';

interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
  className?: string;
}

const CALLOUT_CONFIG: Record<
  CalloutType,
  { icon: LucideIcon; labelKey: string; container: string; iconClass: string }
> = {
  info: {
    icon: Info,
    labelKey: 'docs.callout.info',
    container:
      'border-blue-500/30 border-l-blue-600 bg-blue-50/80 text-blue-950 dark:border-blue-400/25 dark:border-l-blue-400 dark:bg-blue-950/40 dark:text-blue-100',
    iconClass: 'text-blue-600 dark:text-blue-400',
  },
  warning: {
    icon: AlertTriangle,
    labelKey: 'docs.callout.warning',
    container:
      'border-amber-500/30 border-l-amber-600 bg-amber-50/80 text-amber-950 dark:border-amber-400/25 dark:border-l-amber-400 dark:bg-amber-950/40 dark:text-amber-100',
    iconClass: 'text-amber-600 dark:text-amber-400',
  },
  danger: {
    icon: OctagonAlert,
    labelKey: 'docs.callout.danger',
    container:
      'border-red-500/30 border-l-red-600 bg-red-50/80 text-red-950 dark:border-red-400/25 dark:border-l-red-400 dark:bg-red-950/40 dark:text-red-100',
    iconClass: 'text-red-600 dark:text-red-400',
  },
  tip: {
    icon: Lightbulb,
    labelKey: 'docs.callout.tip',
    container:
      'border-emerald-500/30 border-l-emerald-600 bg-emerald-50/80 text-emerald-950 dark:border-emerald-400/25 dark:border-l-emerald-400 dark:bg-emerald-950/40 dark:text-emerald-100',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
  },
  important: {
    icon: Sparkles,
    labelKey: 'docs.callout.important',
    container:
      'border-purple-500/30 border-l-purple-600 bg-purple-50/80 text-purple-950 dark:border-purple-400/25 dark:border-l-purple-400 dark:bg-purple-950/40 dark:text-purple-100',
    iconClass: 'text-purple-600 dark:text-purple-400',
  },
};

export function Callout({
  type = 'info',
  title,
  children,
  className,
}: CalloutProps) {
  const { t } = useTranslation();
  const config = CALLOUT_CONFIG[type];
  const Icon = config.icon;

  return (
    <aside
      role="note"
      className={cn(
        'my-6 rounded-r-lg border border-l-4 px-4 py-3.5 text-sm',
        config.container,
        className
      )}
    >
      <div className="flex items-center gap-2 font-semibold">
        <Icon className={cn('size-4 shrink-0', config.iconClass)} aria-hidden="true" />
        <span>{title ?? t(config.labelKey)}</span>
      </div>
      <div className="mt-1.5 leading-relaxed [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
        {children}
      </div>
    </aside>
  );
}
