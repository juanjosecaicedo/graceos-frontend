"use client"

import AuthLayout from "@/components/auth/layout";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldCheckIcon, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context"

export default function ValidateCodePage() {
  const { t, locale } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get('email') || '';

  useEffect(() => {
    if (!email) {
      router.replace(`/${locale}/forgot-password`);
    }
  }, [email, locale, router]);

  const FormSchema = useMemo(() => z.object({
    code: z.string().min(1, t('validate_code.code_required'))
  }), [t])

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { code: '' }
  })

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/validate-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, token: data.code }),
      });

      const result = await response.json();

      if (response.ok) {
        router.push(`/${locale}/reset-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(data.code)}`);
      } else {
        toast.error(
          result.email || result.message || t('validate_code.error_invalid_code'),
          {
            description: t('validate_code.error_invalid_code'),
            position: "top-right",
          }
        );
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('forgot_password.error_connection'));
    } finally {
      setIsLoading(false);
    }
  }

  if (!email) {
    return null;
  }

  return (
    <AuthLayout title="validate_code.title" description="validate_code.description">
      <div className="w-full space-y-6">
        <p className="text-sm text-muted-foreground">
          {t('validate_code.sent_to')} <strong className="text-foreground">{email}</strong>
        </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='w-full space-y-6'>
            <FormField
              control={form.control}
              name='code'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('validate_code.code_label')}</FormLabel>
                  <FormControl>
                    <Input
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder={t('validate_code.code_placeholder')}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button className="w-full" type='submit' disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('validate_code.validating')}
                </>
              ) : (
                <>
                  <span>{t('validate_code.submit_button')}</span>
                  <ShieldCheckIcon className='ml-1 h-4 w-4' />
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="link"
              className="w-full"
              onClick={() => router.push(`/${locale}/forgot-password`)}
            >
              {t('validate_code.resend_code')}
            </Button>
          </form>
        </Form>
      </div>
    </AuthLayout>
  )
}
