import { useTranslation } from "@/context/i18n-context"
import { cn } from "@/lib/utils"

interface KeyModeSwitchProps {
  isMinor: boolean
  onChange: (isMinor: boolean) => void
}

export function KeyModeSwitch({ isMinor, onChange }: KeyModeSwitchProps) {
  const { t } = useTranslation()
  const modes = [
    { minor: false, label: t("worship.songs.key_picker.major") },
    { minor: true, label: t("worship.songs.key_picker.minor") },
  ]

  return (
    <div className="inline-flex rounded-lg bg-muted p-1">
      {modes.map((mode) => (
        <button
          key={mode.label}
          type="button"
          aria-pressed={isMinor === mode.minor}
          onClick={() => onChange(mode.minor)}
          className={cn(
            "rounded-md px-3 py-1 text-xs font-medium transition-all outline-none",
            "focus-visible:ring-[3px] focus-visible:ring-ring/50",
            isMinor === mode.minor
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {mode.label}
        </button>
      ))}
    </div>
  )
}
