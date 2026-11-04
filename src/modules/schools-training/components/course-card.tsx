'use client'

import { CourseResource } from "@/modules/schools-training/types"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTranslation } from "@/context/i18n-context"
import { GraduationCap, BookOpen, MoreVertical, Edit, Trash2, ArrowRight } from "lucide-react"

interface CourseCardProps {
  course: CourseResource
  onEdit?: (course: CourseResource) => void
  onDelete?: (id: string | number) => void
  onSelect: (course: CourseResource) => void
}

const LEVEL_CONFIG: Record<string, { label: string; badgeClass: string; icon: typeof BookOpen }> = {
  basic: {
    label: 'basic',
    badgeClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    icon: BookOpen,
  },
  intermediate: {
    label: 'intermediate',
    badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    icon: GraduationCap,
  },
}

export function CourseCard({ course, onEdit, onDelete, onSelect }: CourseCardProps) {
  const { t } = useTranslation()
  const { name, description, level, status } = course.attributes
  const levelInfo = LEVEL_CONFIG[level] || {
    label: level,
    badgeClass: 'bg-muted text-muted-foreground',
    icon: BookOpen,
  }
  const LevelIcon = levelInfo.icon
  const isActive = status === 'active'

  return (
    <Card className="group relative flex flex-col justify-between overflow-hidden border border-border/60 hover:border-primary/40 hover:shadow-md transition-all duration-200">
      <div className={`h-1.5 w-full ${isActive ? 'bg-gradient-to-r from-primary via-blue-500 to-indigo-500' : 'bg-muted-foreground/30'}`} />

      <CardHeader className="p-5 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={`font-medium gap-1 ${levelInfo.badgeClass}`}>
              <LevelIcon className="size-3" />
              {levelInfo.label === 'basic' ? t('schools.levels.basic') : levelInfo.label === 'intermediate' ? t('schools.levels.intermediate') : levelInfo.label}
            </Badge>
            <Badge variant={isActive ? 'default' : 'secondary'} className="text-xs">
              {isActive ? t('schools.status.active') : t('schools.status.inactive')}
            </Badge>
          </div>

          {(onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-foreground">
                  <MoreVertical className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(course)}>
                    <Edit className="size-4 mr-2" />
                    {t('common.edit')}
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => onDelete(course.id)}
                  >
                    <Trash2 className="size-4 mr-2" />
                    {t('common.delete')}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <h3 className="text-lg font-bold tracking-tight text-foreground group-hover:text-primary transition-colors line-clamp-1 mt-2">
          {name}
        </h3>
      </CardHeader>

      <CardContent className="p-5 pt-0 flex-1">
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
          {description || t('schools.card.no_description')}
        </p>
      </CardContent>

      <CardFooter className="p-5 pt-3 border-t bg-muted/20 flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-medium">
          {t('schools.card.program')}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onSelect(course)}
          className="group/btn gap-1.5 text-primary hover:text-primary hover:bg-primary/10 font-semibold text-xs"
        >
          {t('schools.card.view_detail')}
          <ArrowRight className="size-3.5 transition-transform group-hover/btn:translate-x-0.5" />
        </Button>
      </CardFooter>
    </Card>
  )
}
