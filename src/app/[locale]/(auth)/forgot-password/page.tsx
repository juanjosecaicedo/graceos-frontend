"use client"

import AuthLayout from "@/components/auth/layout";
import {CheckCheckIcon, SendIcon} from 'lucide-react'

import {zodResolver} from '@hookform/resolvers/zod'
import {useForm} from 'react-hook-form'
import {toast} from 'sonner'
import {z} from 'zod'
import {useState, useMemo} from 'react'

import {Alert, AlertTitle} from '@/components/ui/alert'
import {Button} from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form'
import {Input} from "@/components/ui/input";
import {cn} from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context"

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);

  const FormSchema = useMemo(() => z.object({
    email: z.string().min(1, t('forgot_password.email_required')).email({message: t('forgot_password.email_invalid')})
  }), [t])

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {email: ''}
  })

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        toast.custom(() => (
          <div className="p-1">
            <Alert className='border-green-600 text-green-600 dark:border-green-400 dark:text-green-400'>
              <CheckCheckIcon/>
              <AlertTitle>{result.message}</AlertTitle>
            </Alert>
          </div>
        ));
        form.reset();
      } else {
        toast.error(result.error || t('forgot_password.error_sending'));
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('forgot_password.error_connection'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout title="forgot_password.title">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='w-full max-w-xs space-y-6'>
          <FormField
            control={form.control}
            name='email'
            render={({field}) => (
              <FormItem>
                <FormLabel>{t('forgot_password.email_label')}</FormLabel>
                <FormControl>
                  <Input
                    placeholder={t('forgot_password.email_placeholder')}
                    className={cn(`${form.formState.errors.email ? 'border-red-500' : ''}`)}
                    {...field} />
                </FormControl>
                <FormDescription>{t('forgot_password.description')}</FormDescription>
                <FormMessage/>
              </FormItem>
            )}
          />
          <Button className="w-full" type='submit' disabled={isLoading}>
            <span>{isLoading ? t('forgot_password.sending') : t('forgot_password.submit_button')}</span>
            <SendIcon className='ml-1 h-4 w-4'/>
          </Button>
        </form>
      </Form>
    </AuthLayout>
  )
}