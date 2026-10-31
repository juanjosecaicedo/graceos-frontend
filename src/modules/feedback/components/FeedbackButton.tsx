"use client"

import { useState } from "react"
import {
  MessageSquare,
  Bug,
  Lightbulb,
  MessageCircle,
  X,
  ChevronUp,
  Send,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"
import { useTranslation } from "@/context/i18n-context"
import { useFeedbackMutations } from "../hooks"
import {
  FEEDBACK_MAX_LENGTH,
  type FeedbackType,
} from "../validations/feedbackValidation"

// ─── Types ────────────────────────────────────────────────────────────────────

interface FeedbackTypeOption {
  id: FeedbackType
  labelKey: string
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  color: string
  activeClass: string
}

const TYPES: FeedbackTypeOption[] = [
  {
    id: "bug_report",
    labelKey: "feedback.types.bug_report",
    icon: Bug,
    color: "text-rose-500",
    activeClass:
      "border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400",
  },
  {
    id: "feature_idea",
    labelKey: "feedback.types.feature_idea",
    icon: Lightbulb,
    color: "text-amber-500",
    activeClass:
      "border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400",
  },
  {
    id: "general",
    labelKey: "feedback.types.general",
    icon: MessageCircle,
    color: "text-blue-500",
    activeClass:
      "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400",
  },
]

// ─── Component ────────────────────────────────────────────────────────────────

export function FeedbackButton() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<FeedbackType>("general")
  const [message, setMessage] = useState("")
  const [sent, setSent] = useState(false)

  const { create, isPending } = useFeedbackMutations()

  const MAX = FEEDBACK_MAX_LENGTH
  const remaining = MAX - message.length
  const canSubmit = message.trim().length > 0 && !isPending

  const handleSubmit = () => {
    if (!canSubmit) return

    create.mutate(
      { type, message },
      {
        onSuccess: () => {
          setSent(true)
          // Auto-close after showing success
          setTimeout(() => {
            setOpen(false)
            setTimeout(() => {
              setSent(false)
              setMessage("")
              setType("general")
            }, 300)
          }, 2200)
        },
      },
    )
  }

  const handleClose = () => {
    setOpen(false)
    setTimeout(() => {
      if (!sent) return
      setSent(false)
      setMessage("")
      setType("general")
      create.reset()
    }, 300)
  }

  return (
    <div className="fixed bottom-6 right-6 z-20 flex flex-col items-end gap-3 pointer-events-none">
      {/* ── Panel ── */}
      <div
        id="feedback-panel"
        role="dialog"
        aria-modal="false"
        aria-labelledby="feedback-panel-title"
        aria-hidden={!open}
        inert={!open}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation()
            handleClose()
          }
        }}
        className={cn(
          "w-[340px] rounded-2xl border bg-background shadow-2xl",
          "transition-all duration-300 ease-out origin-bottom-right",
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 translate-y-2 pointer-events-none",
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare
              className="size-4 text-primary"
              aria-hidden="true"
            />
            <span id="feedback-panel-title" className="font-semibold text-sm">
              {t("feedback.title")}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 rounded-full"
            onClick={handleClose}
            aria-label={t("feedback.close_panel_aria")}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Body */}
        <div className="px-5 pb-5">
          {sent ? (
            // ── Success state ──
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col items-center justify-center gap-3 py-8 text-center"
            >
              <div className="flex size-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                <CheckCircle2
                  className="size-7 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
              </div>
              <div>
                <p className="font-semibold text-sm">
                  {t("feedback.success.title")}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t("feedback.success.description")}
                </p>
              </div>
            </div>
          ) : (
            // ── Form ──
            <div className="flex flex-col gap-4">
              {/* Type selector */}
              <div
                role="group"
                aria-label={t("feedback.type_group_aria")}
                className="flex gap-2"
              >
                {TYPES.map((option) => {
                  const Icon = option.icon
                  const isActive = type === option.id
                  const label = t(option.labelKey)
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setType(option.id)}
                      className={cn(
                        "flex flex-1 flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5",
                        "text-xs font-medium transition-all duration-150",
                        "hover:bg-muted/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? option.activeClass
                          : "border-border text-muted-foreground bg-transparent",
                      )}
                      aria-pressed={isActive}
                      aria-label={t("feedback.type_option_aria", {
                        type: label,
                      })}
                    >
                      <Icon
                        className={cn("size-4", isActive ? "" : option.color)}
                        aria-hidden={true}
                      />
                      {label}
                    </button>
                  )
                })}
              </div>

              {/* Textarea */}
              <div className="relative">
                <label htmlFor="feedback-message" className="sr-only">
                  {t("feedback.message_label")}
                </label>
                <Textarea
                  id="feedback-message"
                  value={message}
                  maxLength={MAX}
                  onChange={(e) => setMessage(e.target.value.slice(0, MAX))}
                  placeholder={t("feedback.placeholder")}
                  className="min-h-[110px] resize-none pr-3 pb-6 text-sm"
                  aria-label={t("feedback.message_label")}
                  aria-describedby="feedback-char-count"
                  disabled={isPending}
                />
                <span
                  id="feedback-char-count"
                  aria-label={t("feedback.characters_remaining", {
                    remaining,
                    max: MAX,
                  })}
                  className={cn(
                    "absolute bottom-2 right-3 text-[10px] tabular-nums",
                    remaining < 100
                      ? "text-rose-500"
                      : "text-muted-foreground/60",
                  )}
                >
                  {remaining}/{MAX}
                </span>
              </div>

              {/* Submit */}
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="w-full gap-2"
                size="sm"
              >
                {isPending ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
                    />
                    {t("feedback.sending")}
                  </>
                ) : (
                  <>
                    <Send
                      className="size-3.5"
                      data-icon="inline-start"
                      aria-hidden="true"
                    />
                    {t("feedback.submit")}
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* ── Trigger button ── */}
      <Button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "h-auto gap-2.5 rounded-full px-5 py-3 shadow-lg pointer-events-auto",
          "transition-all duration-200",
          open ? "bg-muted text-foreground hover:bg-muted/80 border" : "",
        )}
        variant={open ? "outline" : "default"}
        aria-expanded={open}
        aria-controls="feedback-panel"
        aria-label={open ? t("feedback.close_aria") : t("feedback.open_aria")}
      >
        {open ? (
          <>
            <X className="size-4" data-icon="inline-start" aria-hidden="true" />
            <span className="text-sm font-medium">{t("feedback.close")}</span>
          </>
        ) : (
          <>
            <MessageSquare
              className="size-4"
              data-icon="inline-start"
              aria-hidden="true"
            />
            <span className="text-sm font-medium">{t("feedback.trigger")}</span>
            <ChevronUp
              className="size-3.5 opacity-60"
              data-icon="inline-end"
              aria-hidden="true"
            />
          </>
        )}
      </Button>
    </div>
  )
}
