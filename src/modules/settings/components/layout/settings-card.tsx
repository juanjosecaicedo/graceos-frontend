import type { ReactNode } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface Props {
  title: string
  description?: string
  children: ReactNode
}

/** One titled block of a settings section. */
export function SettingsCard({ title, description, children }: Props) {
  return (
    <Card className="shadow-2xs">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
    </Card>
  )
}
