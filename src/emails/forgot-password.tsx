import {
  Html,
  Head,
  Tailwind,
  Body,
  Container,
  Section,
  Text,
  Heading,
  Button,
  Hr,
  Link
} from "@react-email/components";
import Header from "@/emails/header";
import Footer from "@/emails/footer";

interface ForgotPasswordEmailProps {
  logo?: string | null;
  userName?: string;
  resetToken?: string;
  resetUrl?: string;
  churchName?: string;
  contactEmail?: string;
  contactPhone?: string;
  expirationTime?: string;
}

export default function ForgotPasswordEmail({
  logo = null,
  userName = "Usuario",
  resetToken = "",
  resetUrl = "",
  churchName = "Iglesia Cristiana Central",
  contactEmail = "info@iglesia.com",
  contactPhone = "+57 300 123 4567",
  expirationTime = "1 hora"
}: ForgotPasswordEmailProps) {

  const fullResetUrl = resetUrl || `${process.env.FRONTEND_URL || 'https://iglesia.com'}/reset-password?token=${resetToken}`;

  return (
    <Html lang="es" dir="ltr">
      <Head/>
      <Tailwind>
        <Body className="bg-gray-100 font-sans">
          <Container className="mx-auto py-8 px-4 max-w-2xl">

            {/* Header Section */}
            <Header churchName={churchName} logo={logo} />

            {/* Main Content */}
            <Section className="bg-white px-8 py-6 shadow-lg">

              {/* Password Reset Badge */}
              <Section className="bg-blue-50 border-blue-200 border rounded-lg p-4 mb-6">
                <Heading className="text-blue-800 text-xl font-bold text-center m-0 mb-2">
                  🔐 Restablecimiento de Contraseña
                </Heading>
                <Text className="text-gray-600 text-center m-0 text-sm">
                  Hemos recibido una solicitud para restablecer tu contraseña
                </Text>
              </Section>

              {/* Greeting */}
              <Section className="mb-6">
                <Text className="text-gray-700 text-base m-0 mb-4">
                  Hola {userName},
                </Text>
                <Text className="text-gray-700 text-base leading-relaxed m-0">
                  Recibimos una solicitud para restablecer la contraseña de tu cuenta en {churchName}. 
                  Si no realizaste esta solicitud, puedes ignorar este correo de forma segura.
                </Text>
              </Section>

              {/* Security Notice */}
              <Section className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
                <Text className="text-yellow-800 m-0 text-sm mb-2">
                  ⚠️ <strong>Aviso de Seguridad:</strong>
                </Text>
                <Text className="text-yellow-700 m-0 text-sm">
                  Este enlace de restablecimiento expirará en <strong>{expirationTime}</strong> por motivos de seguridad.
                </Text>
              </Section>

              {/* Call to Action Button */}
              <Section className="text-center mb-6">
                <Button
                  href={fullResetUrl}
                  className="bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg no-underline inline-block shadow-lg"
                >
                  🔑 Restablecer Mi Contraseña
                </Button>
              </Section>

              {/* Alternative Link */}
              <Section className="bg-gray-50 rounded-lg p-4 mb-6">
                <Text className="text-gray-700 text-sm m-0 mb-2">
                  Si el botón no funciona, copia y pega este enlace en tu navegador:
                </Text>
                <Text className="text-blue-600 text-sm m-0 break-all">
                  <Link href={fullResetUrl} className="underline">
                    {fullResetUrl}
                  </Link>
                </Text>
              </Section>

              {/* Instructions */}
              <Section className="mb-6">
                <Heading className="text-gray-800 text-base font-semibold mb-3 m-0">
                  📋 Instrucciones:
                </Heading>
                <Text className="text-gray-700 text-sm m-0 mb-2">
                  1. Haz clic en el botón "Restablecer Mi Contraseña" de arriba
                </Text>
                <Text className="text-gray-700 text-sm m-0 mb-2">
                  2. Serás dirigido a una página segura para crear tu nueva contraseña
                </Text>
                <Text className="text-gray-700 text-sm m-0 mb-2">
                  3. Ingresa tu nueva contraseña y confírmala
                </Text>
                <Text className="text-gray-700 text-sm m-0">
                  4. Una vez completado, podrás acceder con tu nueva contraseña
                </Text>
              </Section>

              {/* Bible Verse Section */}
              <Section className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
                <Text className="text-green-800 text-center italic m-0 text-sm mb-2">
                  💫 "Por tanto, si alguno está en Cristo, nueva criatura es; 
                  las cosas viejas pasaron; he aquí todas son hechas nuevas."
                </Text>
                <Text className="text-green-600 text-center font-medium m-0 text-xs">
                  - 2 Corintios 5:17
                </Text>
              </Section>

              <Hr className="border-gray-300 my-6"/>

              {/* Contact Information */}
              <Section className="bg-gray-50 rounded-lg p-4">
                <Heading className="text-gray-800 text-base font-semibold mb-3 m-0">
                  📞 ¿Necesitas Ayuda?
                </Heading>

                <Text className="text-gray-700 text-sm m-0 mb-3">
                  Si tienes problemas para restablecer tu contraseña o no realizaste esta solicitud, 
                  contáctanos inmediatamente:
                </Text>

                <Section className="mb-2">
                  <Text className="text-gray-600 m-0 text-sm">
                    ✉️ Email:
                    <Link href={`mailto:${contactEmail}`} className="text-blue-600 underline ml-1">
                      {contactEmail}
                    </Link>
                  </Text>
                </Section>

                <Section>
                  <Text className="text-gray-600 m-0 text-sm">
                    📱 Teléfono:
                    <Link href={`tel:${contactPhone}`} className="text-blue-600 underline ml-1">
                      {contactPhone}
                    </Link>
                  </Text>
                </Section>
              </Section>

              {/* Security Footer */}
              <Section className="mt-6">
                <Text className="text-gray-500 text-xs text-center m-0">
                  🔒 Este es un correo automático generado por motivos de seguridad. 
                  Por favor, no respondas a este mensaje.
                </Text>
              </Section>

            </Section>

            {/* Footer */}
            <Footer churchName={churchName} />
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}