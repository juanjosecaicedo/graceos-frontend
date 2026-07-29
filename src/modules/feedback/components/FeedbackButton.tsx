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
import { cn } from "@/lib/utils"
import { useFeedbackMutations } from "../hooks"

// ─── Types ────────────────────────────────────────────────────────────────────

type FeedbackType = "bug_report" | "feature_idea" | "general"

interface FeedbackTypeOption {
  id: FeedbackType
  label: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  activeClass: string
}

const TYPES: FeedbackTypeOption[] = [
  {
    id: "bug_report",
    label: "Bug Report",
    icon: Bug,
    color: "text-rose-500",
    activeClass:
      "border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400",
  },
  {
    id: "feature_idea",
    label: "Feature Idea",
    icon: Lightbulb,
    color: "text-amber-500",
    activeClass:
      "border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400",
  },
  {
    id: "general",
    label: "General",
    icon: MessageCircle,
    color: "text-blue-500",
    activeClass:
      "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400",
  },
]

// ─── Component ────────────────────────────────────────────────────────────────

export function FeedbackButton() {
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<FeedbackType>("general")
  const [message, setMessage] = useState("")
  const [sent, setSent] = useState(false)

  const { create, isPending } = useFeedbackMutations()

  const MAX = 2000
  const remaining = MAX - message.length
  const canSubmit = message.trim().length > 0 && !isPending

  const handleSubmit = () => {
    if (!canSubmit) return

    create.mutate({ type, message }, {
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
      }
    })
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
        className={cn(
          "w-[340px] rounded-2xl border bg-background shadow-2xl",
          "transition-all duration-300 ease-out origin-bottom-right",
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 translate-y-2 pointer-events-none"
        )}
        aria-hidden={!open}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="size-4 text-primary" />
            <span className="font-semibold text-sm">Enviar Feedback</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 rounded-full"
            onClick={handleClose}
            aria-label="Cerrar panel de feedback"
          >
            <X className="size-4" />
          </Button>
        </div>

        {/* Body */}
        <div className="px-5 pb-5">
          {sent ? (
            // ── Success state ──
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                <CheckCircle2 className="size-7 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="font-semibold text-sm">¡Gracias por tu feedback!</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Tu mensaje ha sido recibido. Lo revisaremos pronto.
                </p>
              </div>
            </div>
          ) : (
            // ── Form ──
            <div className="flex flex-col gap-4">
              {/* Type selector */}
              <div className="flex gap-2">
                {TYPES.map((t) => {
                  const Icon = t.icon
                  const isActive = type === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setType(t.id)}
                      className={cn(
                        "flex flex-1 flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5",
                        "text-xs font-medium transition-all duration-150",
                        "hover:bg-muted/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? t.activeClass
                          : "border-border text-muted-foreground bg-transparent"
                      )}
                      aria-pressed={isActive}
                      aria-label={`Tipo de feedback: ${t.label}`}
                    >
                      <Icon className={cn("size-4", isActive ? "" : t.color)} />
                      {t.label}
                    </button>
                  )
                })}
              </div>

              {/* Textarea */}
              <div className="relative">
                <Textarea
                  id="feedback-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, MAX))}
                  placeholder="Comparte tus pensamientos..."
                  className="min-h-[110px] resize-none pr-3 pb-6 text-sm"
                  aria-label="Mensaje de feedback"
                  aria-describedby="feedback-char-count"
                  disabled={isPending}
                />
                <span
                  id="feedback-char-count"
                  className={cn(
                    "absolute bottom-2 right-3 text-[10px] tabular-nums",
                    remaining < 100 ? "text-rose-500" : "text-muted-foreground/60"
                  )}
                >
                  {remaining}/{MAX}
                </span>
              </div>

              {/* Submit */}
              <Button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="w-full gap-2"
                size="sm"
              >
                {isPending ? (
                  <>
                    <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Enviando…
                  </>
                ) : (
                  <>
                    <Send className="size-3.5" data-icon="inline-start" />
                    Enviar Feedback
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* ── Trigger button ── */}
      <Button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "h-auto gap-2.5 rounded-full px-5 py-3 shadow-lg pointer-events-auto",
          "transition-all duration-200",
          open ? "bg-muted text-foreground hover:bg-muted/80 border" : ""
        )}
        variant={open ? "outline" : "default"}
        aria-expanded={open}
        aria-controls="feedback-panel"
        aria-label={open ? "Cerrar feedback" : "Abrir feedback"}
      >
        {open ? (
          <>
            <X className="size-4" data-icon="inline-start" />
            <span className="text-sm font-medium">Cerrar</span>
          </>
        ) : (
          <>
            <MessageSquare className="size-4" data-icon="inline-start" />
            <span className="text-sm font-medium">Feedback</span>
            <ChevronUp className="size-3.5 opacity-60" data-icon="inline-end" />
          </>
        )}
      </Button>
    </div>
  )
}
