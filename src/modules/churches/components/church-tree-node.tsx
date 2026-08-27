'use client'

import { memo } from 'react'
import { Handle, Position, NodeProps, type Node } from '@xyflow/react'
import { ChurchTreeNodeData } from '../types'
import { Building2, GitFork, Globe2, Users, MapPin, User, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { useTranslation } from '@/context/i18n-context'

export type ChurchNodeProps = NodeProps<Node<ChurchTreeNodeData>>

const TYPE_CONFIG: Record<string, { key: string; icon: typeof Building2; badgeClass: string }> = {
  church: {
    key: 'churches.types.church',
    icon: Building2,
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  child_church: {
    key: 'churches.types.child_church',
    icon: GitFork,
    badgeClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
  },
  mission_field: {
    key: 'churches.types.mission_field',
    icon: Globe2,
    badgeClass: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
  },
  cell: {
    key: 'churches.types.cell',
    icon: Users,
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
  preaching_point: {
    key: 'churches.types.preaching_point',
    icon: MapPin,
    badgeClass: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
  },
}

const STATUS_CONFIG: Record<string, { key: string; dotClass: string }> = {
  active: { key: 'churches.statuses.active', dotClass: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' },
  development: { key: 'churches.statuses.development', dotClass: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' },
  inactive: { key: 'churches.statuses.inactive', dotClass: 'bg-slate-400' },
  closed: { key: 'churches.statuses.closed', dotClass: 'bg-rose-500' },
}

export const ChurchTreeNode = memo(({ data, selected, targetPosition, sourcePosition }: ChurchNodeProps) => {
  const { t } = useTranslation()

  const typeConfig = TYPE_CONFIG[data.type] || {
    key: '',
    icon: Building2,
    badgeClass: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
  }
  const statusConfig = STATUS_CONFIG[data.status] || STATUS_CONFIG.active

  const typeLabel = typeConfig.key ? t(typeConfig.key) : data.type || t('churches.types.church')
  const statusLabel = statusConfig.key ? t(statusConfig.key) : data.status

  const IconComponent = typeConfig.icon
  const accentColor = data.color || '#3B82F6'

  const isTargetTop = targetPosition === 'top'
  const isSourceBottom = sourcePosition === 'bottom'

  return (
    <div
      className={cn(
        'group relative w-[270px] rounded-xl border bg-card text-card-foreground shadow-sm transition-all duration-200 hover:shadow-md',
        selected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background shadow-lg scale-[1.02]' : 'hover:border-primary/50'
      )}
    >
      {/* Handles */}
      <Handle
        type="target"
        position={isTargetTop ? Position.Top : Position.Left}
        className="!w-3 !h-3 !bg-primary !border-2 !border-background shadow-md transition-transform duration-200 hover:scale-125"
      />
      <Handle
        type="source"
        position={isSourceBottom ? Position.Bottom : Position.Right}
        className="!w-3 !h-3 !bg-primary !border-2 !border-background shadow-md transition-transform duration-200 hover:scale-125"
      />

      {/* Top Accent Stripe */}
      <div
        className="h-1.5 w-full rounded-t-xl transition-opacity group-hover:opacity-100"
        style={{ backgroundColor: accentColor }}
      />

      <div className="p-3.5 space-y-2.5">
        {/* Header: Type Badge & Status Indicator */}
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant="outline"
            className={cn('px-2 py-0.5 text-[11px] font-medium flex items-center gap-1.5 border', typeConfig.badgeClass)}
          >
            <IconComponent className="h-3 w-3 shrink-0" />
            <span className="truncate max-w-[120px]">{typeLabel}</span>
          </Badge>

          <div className="flex items-center gap-1.5" title={statusLabel}>
            <span className={cn('h-2 w-2 rounded-full', statusConfig.dotClass)} />
            <span className="text-[10px] text-muted-foreground capitalize font-medium">{statusLabel}</span>
          </div>
        </div>

        {/* Church Name */}
        <div className="space-y-0.5">
          <h3 className="font-semibold text-sm leading-tight text-foreground line-clamp-2" title={data.name}>
            {data.name}
          </h3>
          {data.city && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
              <MapPin className="h-3 w-3 shrink-0 text-muted-foreground/70" />
              <span className="truncate">{data.city}</span>
            </p>
          )}
        </div>

        {/* Info Grid / Footer Details */}
        <div className="pt-2 border-t border-border/50 grid grid-cols-2 gap-2 text-xs">
          {/* Members count */}
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <div className="p-1 rounded bg-muted/60 text-foreground/80">
              <Users className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="text-[10px] leading-none text-muted-foreground/70 font-medium">{t('churches.tree.drawer.members')}</p>
              <p className="font-bold text-xs text-foreground">{data.total_members ?? 0}</p>
            </div>
          </div>

          {/* District Name */}
          {data.district?.name ? (
            <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
              <div className="p-1 rounded bg-muted/60 text-foreground/80 shrink-0">
                <ShieldCheck className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] leading-none text-muted-foreground/70 font-medium truncate">{t('churches.tree.drawer.district')}</p>
                <p className="font-semibold text-xs text-foreground truncate" title={data.district.name}>
                  {data.district.name}
                </p>
              </div>
            </div>
          ) : data.responsible?.name ? (
            <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
              <div className="p-1 rounded bg-muted/60 text-foreground/80 shrink-0">
                <User className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] leading-none text-muted-foreground/70 font-medium truncate">{t('churches.tree.drawer.responsible')}</p>
                <p className="font-semibold text-xs text-foreground truncate" title={data.responsible.name}>
                  {data.responsible.name}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-muted-foreground/60 text-[11px] italic">
              {t('churches.tree.no_district')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

ChurchTreeNode.displayName = 'ChurchTreeNode'
