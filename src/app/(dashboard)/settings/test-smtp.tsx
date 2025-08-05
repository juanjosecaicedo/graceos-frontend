
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {z} from "zod";
import {useState} from "react";

export const smtpTestSchema = z.object({
  to: z.string().email("Correo de destino inválido"),
  subject: z.string().min(1, "Asunto requerido"),
  message: z.string().min(1, "Mensaje requerido"),
})

export type SmtpTestFormData = z.infer<typeof smtpTestSchema>

export default function TestSmtp(){
  const [sending, setSending] = useState(false)
  const [response, setResponse] = useState<string | null>(null)

  const form = useForm<SmtpTestFormData>({
    resolver: zodResolver(smtpTestSchema),
    defaultValues: {
      to: "",
      subject: "",
      message: "",
    },
  })

  const onSubmit = async (data: SmtpTestFormData) => {
    setSending(true)
    setResponse(null)

    try {
      const res = await fetch("/api/test-smtp", {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
        },
      })

      const result = await res.json()
      setResponse(result.message || "Correo enviado con éxito")
    } catch (error) {
      setResponse("Error al enviar el correo de prueba")
    } finally {
      setSending(false)
    }
  }


  return (
    <Card className="max-w-xl mt-9">
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="to"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correo de destino</FormLabel>
                  <FormControl>
                    <Input placeholder="destinatario@correo.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Asunto</FormLabel>
                  <FormControl>
                    <Input placeholder="Correo de prueba" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mensaje</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Este es un mensaje de prueba SMTP." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" disabled={sending}>
              {sending ? "Enviando..." : "Enviar prueba"}
            </Button>

            {response && <p className="text-sm text-center mt-2">{response}</p>}
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}