"use client";

import { CourseResource } from "@/modules/schools-training/types";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { GraduationCap, BookOpen, MoreVertical, Edit, Trash2, ArrowRight, Award, UserCheck } from "lucide-react";

interface CourseCardProps {
  course: CourseResource;
  onEdit?: (course: CourseResource) => void;
  onDelete?: (id: string | number) => void;
  onSelect: (course: CourseResource) => void;
}

const LEVEL_CONFIG = {
  basic: { badgeClass: "bg-blue-500/10 text-blue-600 border-blue-500/20", icon: BookOpen },
  intermediate: { badgeClass: "bg-amber-500/10 text-amber-600 border-amber-500/20", icon: GraduationCap },
  advanced: { badgeClass: "bg-purple-500/10 text-purple-600 border-purple-500/20", icon: Award },
} as const;

export function CourseCard({ course, onEdit, onDelete, onSelect }: CourseCardProps) {
  const { t } = useTranslation();
  const { name, description, level, status, is_public_to_members, tutors = [] } = course.attributes;
  const levelInfo = LEVEL_CONFIG[level as keyof typeof LEVEL_CONFIG] || LEVEL_CONFIG.basic;
  const LevelIcon = levelInfo.icon;
  const isActive = status === "active";

  return (
    <Card className="group relative flex flex-col justify-between overflow-hidden border border-border/60 hover:border-primary/40 hover:shadow-md transition-all">
      <div className={`h-1.5 w-full ${isActive ? "bg-gradient-to-r from-primary to-indigo-500" : "bg-muted-foreground/30"}`} />
      <CardHeader className="p-4 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant="outline" className={`font-medium gap-1 text-xs ${levelInfo.badgeClass}`}>
              <LevelIcon className="size-3" />
              {t(`schools.levels.${level}`)}
            </Badge>
            <Badge variant={isActive ? "default" : "secondary"} className="text-xs">{t(`schools.status.${status}`)}</Badge>
            <Badge variant="outline" className="text-xs">{t(is_public_to_members ? "schools.card.public_to_members" : "schools.card.private_to_members")}</Badge>
          </div>
          {(onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="size-7 text-muted-foreground"><MoreVertical className="size-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && <DropdownMenuItem onClick={() => onEdit(course)}><Edit className="size-4 mr-2" />{t("common.edit")}</DropdownMenuItem>}
                {onDelete && <DropdownMenuItem className="text-destructive" onClick={() => onDelete(course.id)}><Trash2 className="size-4 mr-2" />{t("common.delete")}</DropdownMenuItem>}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1 mt-2">{name}</h3>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-1 space-y-2">
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{description || t("schools.card.no_description")}</p>
        {tutors.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-1">
            <UserCheck className="size-3.5 text-primary shrink-0" />
            <span className="truncate font-medium">{tutors.map((tu) => tu.full_name).join(", ")}</span>
          </div>
        )}
      </CardContent>
      <CardFooter className="p-4 pt-2 border-t bg-muted/20 flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-medium">{t("schools.card.program")}</span>
        <Button variant="ghost" size="sm" onClick={() => onSelect(course)} className="gap-1 text-primary hover:bg-primary/10 text-xs">
          {t("schools.card.view_detail")}
          <ArrowRight className="size-3.5" />
        </Button>
      </CardFooter>
    </Card>
  );
}
