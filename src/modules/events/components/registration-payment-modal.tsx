'use client'

import { useState } from "react"
import { EventRegistration } from "@/modules/events/types"
import { useEventRegistrationMutations } from "@/modules/events/hooks/useEventRegistrationMutations"
import { useTranslation } from "@/context/i18n-context"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { DollarSign, AlertCircle, CheckCircle2 } from "lucide-react"

interface RegistrationPaymentModalProps {
  registration: EventRegistration | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RegistrationPaymentModal({
  registration,
  open,
  onOpenChange,
}: RegistrationPaymentModalProps) {
  const { t } = useTranslation()
  const { recordPaymentRegistration } = useEventRegistrationMutations()

  const [amount, setAmount] = useState<string>("")
  const [notes, setNotes] = useState<string>("")

  if (!registration) return null

  const balanceDue = Number(registration.balance_due ?? 0)
  const totalPaid = Number(registration.amount_paid ?? 0)
  const totalPrice = Number(registration.total_price ?? 0)
  const numAmount = parseFloat(amount) || 0

  const isExceedingBalance = numAmount > balanceDue && balanceDue > 0
  const isInvalidAmount = numAmount <= 0 || isExceedingBalance

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isInvalidAmount) return

    await recordPaymentRegistration.mutateAsync({
      id: registration.id,
      amount: numAmount,
      notes,
    })

    setAmount("")
    setNotes("")
    onOpenChange(false)
  }

  const handlePayFullBalance = () => {
    setAmount(balanceDue.toString())
  }

  const participantName =
    registration.registrant_type === "member" && registration.member
      ? `${registration.member.first_name} ${registration.member.last_name}`
      : registration.guest_name || "Invitado"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>{t("events.payment_modal.title") || "Registrar Pago / Abono"}</DialogTitle>
              <DialogDescription>
                Código: <span className="font-mono font-semibold text-foreground">{registration.registration_code}</span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Resumen del Participante y Evento */}
          <div className="p-3 rounded-lg bg-muted/50 border space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Participante:</span>
              <span className="font-medium text-foreground">{participantName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Costo Total del Evento:</span>
              <span className="font-semibold">${totalPrice.toLocaleString("es-CO", { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Monto Pagado a la fecha:</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                ${totalPaid.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between pt-1 border-t border-border/60">
              <span className="font-medium text-foreground">Saldo Pendiente:</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">
                ${balanceDue.toLocaleString("es-CO", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Formulario de Pago */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="payment_amount">{t("events.payment_modal.amount_label") || "Monto a abonar"}</Label>
              {balanceDue > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  className="h-6 text-xs text-primary hover:underline px-1"
                  onClick={handlePayFullBalance}
                >
                  Saldar total (${balanceDue.toLocaleString()})
                </Button>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">$</span>
              <Input
                id="payment_amount"
                type="number"
                step="0.01"
                min="0"
                max={balanceDue > 0 ? balanceDue : undefined}
                placeholder="0.00"
                className="pl-7"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
              />
            </div>

            {isExceedingBalance && (
              <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium mt-1">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>El monto abonado no puede superar el saldo pendiente (${balanceDue.toLocaleString()}).</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment_notes">{t("events.payment_modal.notes_label") || "Notas o comprobante (opcional)"}</Label>
            <Textarea
              id="payment_notes"
              placeholder="Ej: Transferencia Nequi #123456, Pago en efectivo en caja..."
              className="resize-none text-sm"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("common.cancel") || "Cancelar"}
            </Button>
            <Button
              type="submit"
              disabled={isInvalidAmount || recordPaymentRegistration.isPending}
              className="gap-1.5"
            >
              <CheckCircle2 className="h-4 w-4" />
              {recordPaymentRegistration.isPending ? "Guardando..." : "Confirmar Pago"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
