"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Database, Download } from "lucide-react"
import { ConfigValidation } from "./config-validation"

import { useTranslation } from "@/context/i18n-context"

interface BackupSettingsTabProps {
  onBackup: () => Promise<void>
  onRestore: (event: React.ChangeEvent<HTMLInputElement>) => Promise<void>
  onInitializeDefaults: () => Promise<void>
  onClearCache: () => Promise<void>
}

export function BackupSettingsTab({ onBackup, onRestore, onInitializeDefaults, onClearCache }: BackupSettingsTabProps) {
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Database className="h-5 w-5" />
          <span>{t("settings.backups.title")}</span>
        </CardTitle>
        <CardDescription>{t("settings.backups.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("settings.backups.backup_card_title")}</CardTitle>
              <CardDescription>{t("settings.backups.backup_card_description")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={onBackup} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                {t("settings.backups.backup_button_label")}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("settings.backups.restore_card_title")}</CardTitle>
              <CardDescription>{t("settings.backups.restore_card_description")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input type="file" accept=".json" onChange={onRestore} />
              <p className="text-sm text-muted-foreground">
                {t("settings.backups.restore_file_placeholder")}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("settings.backups.validation_title")}</CardTitle>
            <CardDescription>{t("settings.backups.validation_description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ConfigValidation />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("settings.backups.defaults_title")}</CardTitle>
            <CardDescription>{t("settings.backups.defaults_description")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={onInitializeDefaults}>
                {t("settings.backups.defaults_button")}
              </Button>
              <Button variant="outline" size="sm" onClick={onClearCache}>
                {t("settings.backups.cache_button")}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              {t("settings.backups.system_management_description")}
            </p>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  )
}
