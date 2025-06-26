import { LayoutDashboard, Upload, QrCode } from "lucide-react"

import { NavItem } from "@/components/nav-item"
import { Separator } from "@/components/ui/separator"

interface AppSidebarProps {
  isCollapsed: boolean
}

export const AppSidebar = ({ isCollapsed }: AppSidebarProps) => {
  return (
    <div className="flex flex-col h-full space-y-4 py-4 text-sm">
      <div className="px-3 py-2">
        <h2 className="mb-2 px-3 text-lg font-semibold tracking-tight">Dashboard</h2>
        <div className="space-y-1">
          <NavItem label="Visión General" icon={LayoutDashboard} href="/dashboard" />
        </div>
      </div>
      <Separator />
      <div className="px-3 py-2">
        <h2 className="mb-2 px-3 text-lg font-semibold tracking-tight">Herramientas</h2>
        <div className="space-y-1">
          <NavItem label="Generador QR" icon={QrCode} href="/dashboard/qr" />
          <NavItem label="Importar Datos" icon={Upload} href="/import" />
        </div>
      </div>
    </div>
  )
}
