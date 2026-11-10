import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

export interface MemberStatCardItemProps {
  title: string
  icon: React.ReactNode
  value: number
  badgeText: string
  badgeClass?: string
  progressValue: number
  indicatorClass?: string
  description: string
  hoverBorderClass?: string
  iconBoxClass?: string
}

export const MemberStatCardItem = ({
  title,
  icon,
  value,
  badgeText,
  badgeClass,
  progressValue,
  indicatorClass,
  description,
  hoverBorderClass,
  iconBoxClass,
}: MemberStatCardItemProps) => {
  return (
    <Card className={cn(
      "border-border/80 shadow-2xs transition-all duration-200 hover:shadow-xs",
      hoverBorderClass
    )}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={cn(
          "size-9 rounded-xl border flex items-center justify-center shrink-0",
          iconBoxClass
        )}>
          {icon}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-extrabold tracking-tight text-foreground">{value}</span>
          <Badge variant="outline" className={cn("text-[11px] font-medium", badgeClass)}>
            {badgeText}
          </Badge>
        </div>
        <Progress value={progressValue} className="h-1.5" indicatorClassName={indicatorClass} />
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}

