"use client"

import { useState } from "react"
import { LogOut } from "lucide-react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/auth-context"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"
import { useTranslation } from "@/context/i18n-context"

interface LogoutButtonProps {
  variant?: "dropdown" | "button"
  className?: string
  onLogoutStart?: () => void
}

export function LogoutButton({ variant = "dropdown", className, onLogoutStart }: LogoutButtonProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const { logout, user } = useAuth()
  const { t, locale } = useTranslation()
  const router = useRouter()

  const handleLogout = async () => {
    setIsLoggingOut(true)
    onLogoutStart?.()

    try {
      await logout()

      toast({
        title: t('auth.logout.success_title'),
        description: t('auth.logout.success_description'),
      })

      // Redirigir al login
      router.push(`/${locale}/login`)
      router.refresh()
    } catch (error) {
      console.error("Error during logout:", error)
      toast({
        title: t('auth.logout.error_title'),
        description: t('auth.logout.error_description'),
        variant: "destructive",
      })
    } finally {
      setIsLoggingOut(false)
    }
  }

  const confirmDescription = t('auth.logout.confirm_description', {
    name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim()
  })

  if (variant === "dropdown") {
    return (
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <DropdownMenuItem
            className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
            onSelect={(e) => {
              e.preventDefault() // Prevenir que se cierre el dropdown
            }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            {t('auth.logout.button')}
          </DropdownMenuItem>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('auth.logout.confirm_title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoggingOut}>{t('auth.logout.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              {isLoggingOut ? t('auth.logout.loading') : t('auth.logout.button')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" disabled={isLoggingOut} className={className}>
          <LogOut className="mr-2 h-4 w-4" />
          {isLoggingOut ? t('auth.logout.loading') : t('auth.logout.button')}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('auth.logout.confirm_title')}</AlertDialogTitle>
          <AlertDialogDescription>
            {confirmDescription}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoggingOut}>{t('auth.logout.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
          >
            {isLoggingOut ? t('auth.logout.loading') : t('auth.logout.button')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
