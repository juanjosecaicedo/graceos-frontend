"use client"

import AuthLayout from "@/components/auth/layout";
import {z} from "zod";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Form} from "@/components/ui/form";
import {Button} from "@/components/ui/button";
import {SaveIcon, Loader2} from "lucide-react";
import PasswordField from "@/components/forms/PasswordField";
import {useEffect, useState, useMemo} from "react";
import {useSearchParams, useRouter} from "next/navigation";
import {toast} from "sonner";
import {Alert, AlertTitle, AlertDescription} from "@/components/ui/alert";
import {AlertCircle, CheckCircle2} from "lucide-react";
import { useTranslation } from "@/context/i18n-context"

export default function ResetPasswordPage() {
  const { t, locale } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [tokenMessage, setTokenMessage] = useState('');
  const [isValidating, setIsValidating] = useState(true);
  
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const FormSchema = useMemo(() => z.object({
    password: z.string().min(6, t('reset_password.password_min')),
    passwordConfirm: z.string().min(6, t('reset_password.confirm_password_min'))
  }).refine((data) => data.password === data.passwordConfirm, {
    message: t('reset_password.passwords_dont_match'),
    path: ['passwordConfirm']
  }), [t])

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {password: '', passwordConfirm: ''}
  })

  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        setTokenValid(false);
        setTokenMessage(t('reset_password.token_not_found'));
        setIsValidating(false);
        return;
      }

      try {
        const response = await fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`);
        const result = await response.json();
        
        setTokenValid(result.valid);
        setTokenMessage(result.message);
      } catch (error) {
        console.error('Error validating token:', error);
        setTokenValid(false);
        setTokenMessage(t('reset_password.error_validating'));
      } finally {
        setIsValidating(false);
      }
    };

    validateToken();
  }, [token, t]);

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    if (!token) return;
    
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          password: data.password,
          passwordConfirm: data.passwordConfirm
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(result.message);
        // Redirect to login after successful password reset
        setTimeout(() => {
          router.push(`/${locale}/login`);
        }, 1000);
      } else {
        toast.error(result.error || t('reset_password.error_changing'));
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('forgot_password.error_connection'));
    } finally {
      setIsLoading(false);
    }
  }

  if (isValidating) {
    return (
      <AuthLayout title="reset_password.validating_token">
        <div className="w-full max-w-xs text-center">
          <p className="text-gray-600">{t('reset_password.validating_token')}</p>
        </div>
      </AuthLayout>
    );
  }

  if (tokenValid === false) {
    return (
      <AuthLayout title="reset_password.invalid_token_title">
        <div className="w-full max-w-xs space-y-4">
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertTitle className="text-red-800">{t('reset_password.invalid_token_title')}</AlertTitle>
            <AlertDescription className="text-red-700">
              {tokenMessage}
            </AlertDescription>
          </Alert>
          <Button 
            className="w-full" 
            onClick={() => router.push(`/${locale}/forgot-password`)}
          >
            {t('reset_password.request_new_link')}
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="reset_password.title">
      <div className="w-full max-w-xs space-y-6">
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-800">{t('reset_password.valid_token_title')}</AlertTitle>
          <AlertDescription className="text-green-700">
            {t('reset_password.valid_token_description')}
          </AlertDescription>
        </Alert>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='w-full space-y-6'>
            <PasswordField control={form.control} name='password' label={t('reset_password.new_password_label')} />
            <PasswordField control={form.control} name='passwordConfirm' label={t('reset_password.confirm_password_label')} />
            <Button className="w-full" type='submit' disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('reset_password.saving')}
                </>
              ) : (
                <>
                  <span>{t('reset_password.save_button')}</span>
                  <SaveIcon className='ml-1 h-4 w-4'/>
                </>
              )}
            </Button>
          </form>
        </Form>
      </div>
    </AuthLayout>
  )
}