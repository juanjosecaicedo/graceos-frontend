'use client'

import { Card, CardContent } from "@/components/ui/card"
import { CourseResource } from "@/modules/schools-training/types"
import { useTranslation } from "@/context/i18n-context"
import { BookOpen, CheckCircle2, GraduationCap, Award } from "lucide-react"

interface CourseStatsProps {
  courses: CourseResource[]
  totalCount?: number
  isLoading?: boolean
}

export function CourseStats({ courses, totalCount, isLoading }: CourseStatsProps) {
  const { t } = useTranslation()
  const total = totalCount ?? courses.length
  const activeCount = courses.filter(c => c.attributes.status === 'active').length
  const basicCount = courses.filter(c => c.attributes.level === 'basic').length
  const intermediateCount = courses.filter(c => c.attributes.level === 'intermediate').length

  const stats = [
    {
      title: t('schools.stats.total_courses'),
      value: isLoading ? '...' : total,
      description: t('schools.stats.catalog_description'),
      icon: GraduationCap,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      borderColor: 'border-primary/20',
    },
    {
      title: t('schools.stats.active_courses'),
      value: isLoading ? '...' : activeCount,
      description: t('schools.stats.active_description'),
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20',
    },
    {
      title: t('schools.stats.basic_level'),
      value: isLoading ? '...' : basicCount,
      description: t('schools.stats.basic_description'),
      icon: BookOpen,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
    },
    {
      title: t('schools.stats.intermediate_level'),
      value: isLoading ? '...' : intermediateCount,
      description: t('schools.stats.intermediate_description'),
      icon: Award,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/20',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon
        return (
          <Card key={i} className={`border ${stat.borderColor} transition-all duration-200 hover:shadow-sm`}>
            <CardContent className="p-4 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {stat.title}
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold tracking-tight">{stat.value}</span>
                </div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bgColor} ${stat.color} flex items-center justify-center shrink-0`}>
                <Icon className="size-5" />
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
