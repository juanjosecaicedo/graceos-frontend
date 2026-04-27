"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { SettingApi } from "@/lib/setting-api"
import { useTranslation } from "@/context/i18n-context"

type ValidationResult = {
  isComplete: boolean
  missingFields: string[]
  warnings: string[]
}

export function ConfigValidation() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [validation, setValidation] = useState<ValidationResult | null>(null)
  const [loading, setLoading] = useState(false)

  const checkValidation = async () => {
    setLoading(true)
    try {
      const result = await SettingApi.validateChurchSetup()
      setValidation(result)
    } catch (error) {
      toast({
        title: t("common.error"),
        description: t("settings.config_validation.error") + ": " + (error instanceof Error ? error.message : t("common.unknown_error")),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkValidation()
  }, [])

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">{t("settings.config_validation.loading")}</p>
      </div>
    )
  }

  if (!validation) {
    return (
      <div className="text-center py-4">
        <Button onClick={checkValidation} variant="outline">
          <AlertCircle className="mr-2 h-4 w-4" />
          {t("settings.config_validation.validate_button")}
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">{t("settings.config_validation.title")}</h4>
        <Badge variant={validation.isComplete ? "default" : "destructive"}>
          {validation.isComplete ? t("settings.config_validation.status_complete") : t("settings.config_validation.status_incomplete")}
        </Badge>
      </div>

      {validation.missingFields.length > 0 && (
        <div className="p-4 border border-red-200 rounded-lg bg-red-50">
          <h5 className="font-medium text-red-800 mb-2">{t("settings.config_validation.missing_fields")}</h5>
          <ul className="list-disc list-inside text-sm text-red-700">
            {validation.missingFields.map((field, index) => (
              <li key={index}>{field}</li>
            ))}
          </ul>
        </div>
      )}

      {validation.warnings.length > 0 && (
        <div className="p-4 border border-yellow-200 rounded-lg bg-yellow-50">
          <h5 className="font-medium text-yellow-800 mb-2">{t("settings.config_validation.warnings")}</h5>
          <ul className="list-disc list-inside text-sm text-yellow-700">
            {validation.warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {validation.isComplete && validation.warnings.length === 0 && (
        <div className="p-4 border border-green-200 rounded-lg bg-green-50">
          <p className="text-green-800 font-medium">{t("settings.config_validation.success_message")}</p>
        </div>
      )}

      <Button onClick={checkValidation} variant="outline" size="sm">
        <AlertCircle className="mr-2 h-4 w-4" />
        {t("settings.config_validation.revalidate_button")}
      </Button>
    </div>
  )
}
