"use client"

import AuthLayout from "@/components/auth/layout";
import {z} from "zod";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Form} from "@/components/ui/form";
import {Button} from "@/components/ui/button";
import {SaveIcon} from "lucide-react";
import PasswordField from "@/components/forms/PasswordField";
import {useEffect, useState} from "react";
import {useSearchParams, useRouter} from "next/navigation";
import {toast} from "sonner";
import {Alert, AlertTitle, AlertDescription} from "@/components/ui/alert";
import {AlertCircle, CheckCircle2} from "lucide-react";

const FormSchema = z.object({
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  passwordConfirm: z.string().min(6, 'La confirmación de contraseña debe tener al menos 6 caracteres')
}).refine((data) => data.password === data.passwordConfirm, {
  message: 'Las contraseñas no coinciden',
  path: ['passwordConfirm']
})
export default function ResetPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [tokenMessage, setTokenMessage] = useState('');
  const [isValidating, setIsValidating] = useState(true);
  
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {password: '', passwordConfirm: ''}
  })

  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        setTokenValid(false);
        setTokenMessage('Token de restablecimiento no encontrado.');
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
        setTokenMessage('Error al validar el token.');
      } finally {
        setIsValidating(false);
      }
    };

    validateToken();
  }, [token]);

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
          router.push('/login');
        }, 1000);
      } else {
        toast.error(result.error || 'Error al cambiar la contraseña');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error de conexión. Por favor, intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  }

  if (isValidating) {
    return (
      <AuthLayout title="Validando Token">
        <div className="w-full max-w-xs text-center">
          <p className="text-gray-600">Validando token de restablecimiento...</p>
        </div>
      </AuthLayout>
    );
  }

  if (tokenValid === false) {
    return (
      <AuthLayout title="Token Inválido">
        <div className="w-full max-w-xs space-y-4">
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertTitle className="text-red-800">Token Inválido</AlertTitle>
            <AlertDescription className="text-red-700">
              {tokenMessage}
            </AlertDescription>
          </Alert>
          <Button 
            className="w-full" 
            onClick={() => router.push('/forgot-password')}
          >
            Solicitar Nuevo Enlace
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Cambiar Contraseña">
      <div className="w-full max-w-xs space-y-6">
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-800">Token Válido</AlertTitle>
          <AlertDescription className="text-green-700">
            Puedes proceder a cambiar tu contraseña.
          </AlertDescription>
        </Alert>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='w-full space-y-6'>
            <PasswordField control={form.control} name='password' label='Nueva Contraseña' />
            <PasswordField control={form.control} name='passwordConfirm' label='Confirmar Nueva Contraseña' />
            <Button className="w-full" type='submit' disabled={isLoading}>
              <span>{isLoading ? 'Guardando...' : 'Guardar contraseña'}</span>
              <SaveIcon className='ml-1 h-4 w-4'/>
            </Button>
          </form>
        </Form>
      </div>
    </AuthLayout>
  )
}