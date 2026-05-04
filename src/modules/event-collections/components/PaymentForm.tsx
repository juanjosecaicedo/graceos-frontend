"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createPaymentSchema, CreatePaymentInput } from "../validations/eventCollectionValidation";
import { useRecordPayment } from "../hooks/useEventCollections";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface PaymentFormProps {
  eventCollectionId: number;
  onSuccess?: () => void;
}

import { useTranslation } from "@/context/i18n-context";

export function PaymentForm({ eventCollectionId, onSuccess }: PaymentFormProps) {
  const { data: membersData } = useMembers({ perPage: 100 });
  const paymentMutation = useRecordPayment();
  const { t } = useTranslation();

  const form = useForm<any>({
    resolver: zodResolver(createPaymentSchema),
    defaultValues: {
      eventCollectionId,
      amount: 0,
      paymentMethod: "cash",
      status: "completed",
      paymentDate: new Date(),
    },
  });

  const onSubmit = async (values: CreatePaymentInput) => {
    try {
      await paymentMutation.mutateAsync(values);
      toast.success(t("eventCollections.payment.success"));
      onSuccess?.();
    } catch (error) {
      toast.error(t("eventCollections.payment.error"));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="memberId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("eventCollections.payment.member")}</FormLabel>
              <Select 
                onValueChange={(val) => field.onChange(parseInt(val))} 
                defaultValue={field.value?.toString()}
              >
                <FormControl>
                  <SelectTrigger className="bg-slate-900 border-slate-800 text-slate-100">
                    <SelectValue placeholder={t("eventCollections.payment.select_member")} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                  {membersData?.data?.map((member: any) => (
                    <SelectItem key={member.id} value={member.id.toString()}>
                      {member.firstName} {member.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="personName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("eventCollections.payment.external_person")}</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Juan Pérez" {...field} className="bg-slate-900 border-slate-800 text-slate-100" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("eventCollections.payment.amount")}</FormLabel>
              <FormControl>
                <Input type="number" {...field} className="bg-slate-900 border-slate-800 text-slate-100" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="paymentMethod"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("eventCollections.payment.method")}</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="bg-slate-900 border-slate-800 text-slate-100">
                      <SelectValue placeholder={t("eventCollections.payment.select")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                    <SelectItem value="cash">{t("eventCollections.payment.cash")}</SelectItem>
                    <SelectItem value="transfer">{t("eventCollections.payment.transfer")}</SelectItem>
                    <SelectItem value="card">{t("eventCollections.payment.card")}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="paymentDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("eventCollections.payment.date")}</FormLabel>
                <FormControl>
                  <Input type="date" {...field} value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''} className="bg-slate-900 border-slate-800 text-slate-100" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500" disabled={paymentMutation.isPending}>
          {paymentMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {t("eventCollections.payment.submit")}
        </Button>
      </form>
    </Form>
  );
}
