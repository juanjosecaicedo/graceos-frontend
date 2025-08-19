// emails/new-event.tsx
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

interface EmailEventProps {
  logo?: string | null;
  eventTitle?: string;
  eventDate?: string;
  eventLocation?: string;
  eventDescription?: string;
  type?: 'programming' | 'promotion' | 'confirmation' | 'reminder' | 'cancellation' | 'update';
  customMessage?: string;
  churchName?: string;
  eventTime?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export default function EmailEvent(
  {
    logo = null,
    eventTitle = "Nuevo Evento",
    eventDate = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    eventLocation = "Iglesia Central",
    eventDescription = "Te invitamos a participar de este especial evento en nuestra iglesia.",
    type = 'programming',
    customMessage,
    churchName = "Iglesia Cristiana Central",
    eventTime = "7:00 PM",
    contactEmail = "info@iglesia.com",
    contactPhone = "+57 300 123 4567"
  }: EmailEventProps) {

  const typeConfig = {
    promotion: {
      title: "🎉 Promoción de Evento",
      subtitle: "¡Nueva oferta de evento en nuestra iglesia!",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      buttonColor: "bg-purple-600",
      textColor: "text-purple-800",
      icon: "🎉"
    },
    programming: {
      title: "🎉 Programación de Evento",
      subtitle: "¡Nueva programación de evento en nuestra iglesia!",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      buttonColor: "bg-purple-600",
      textColor: "text-purple-800",
      icon: "🎉"
    },
    confirmation: {
      title: "✅ Confirmación de Evento",
      subtitle: "¡Tu evento ha sido creado exitosamente!",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      buttonColor: "bg-green-600",
      textColor: "text-green-800",
      icon: "🎉"
    },
    reminder: {
      title: "📅 Recordatorio de Evento",
      subtitle: "¡No olvides nuestro próximo evento!",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      buttonColor: "bg-blue-600",
      textColor: "text-blue-800",
      icon: "⏰"
    },
    cancellation: {
      title: "❌ Cancelación de Evento",
      subtitle: "Lamentamos informarte sobre esta cancelación",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      buttonColor: "bg-red-600",
      textColor: "text-red-800",
      icon: "😔"
    },
    update: {
      title: "🔄 Actualización de Evento",
      subtitle: "Hay cambios importantes en tu evento",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      buttonColor: "bg-yellow-600",
      textColor: "text-yellow-800",
      icon: "📝"
    }
  };

  const config = typeConfig[type];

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

              {/* Event Type Badge */}
              <Section className={`${config.bgColor} ${config.borderColor} border rounded-lg p-4 mb-6`}>
                <Heading className={`${config.textColor} text-xl font-bold text-center m-0 mb-2`}>
                  {config.icon} {config.title}
                </Heading>
                <Text className="text-gray-600 text-center m-0 text-sm">
                  {config.subtitle}
                </Text>
              </Section>

              {/* Custom Message */}
              {customMessage && (
                <Section className="bg-gray-50 border-l-4 border-gray-400 p-4 mb-6">
                  <Text className="text-gray-700 m-0 italic">
                    💬 {customMessage}
                  </Text>
                </Section>
              )}

              {/* Event Details Card */}
              <Section className="border border-gray-200 rounded-lg p-6 mb-6 bg-gray-50">
                <Heading className="text-gray-800 text-lg font-semibold mb-4 m-0">
                  📋 Detalles del Evento
                </Heading>

                <Section className="mb-3">
                  <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-20">🎯 Evento:</Text>
                  <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{eventTitle}</Text>
                </Section>

                <Section className="mb-3">
                  <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-20">📅 Fecha:</Text>
                  <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{eventDate}</Text>
                </Section>

                <Section className="mb-3">
                  <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-20">🕐 Hora:</Text>
                  <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{eventTime}</Text>
                </Section>

                <Section className="mb-3">
                  <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-20">📍 Lugar:</Text>
                  <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{eventLocation}</Text>
                </Section>
              </Section>

              {/* Event Description */}
              <Section className="mb-6">
                <Text className="text-gray-700 text-base leading-relaxed m-0">
                  {eventDescription}
                </Text>
              </Section>

              {/* Call to Action Button */}
              {type !== 'cancellation' && (
                <Section className="text-center mb-6">
                  <Button
                    href={`${process.env.FRONTEND_URL || 'https://iglesia.com'}/eventos`}
                    className={`${config.buttonColor} text-white font-semibold py-3 px-8 rounded-lg no-underline inline-block shadow-lg`}
                  >
                    {type === 'confirmation' ? '📖 Ver Evento' :
                      type === 'reminder' ? '✅ Confirmar Asistencia' :
                        '📖 Ver Detalles'}
                  </Button>
                </Section>
              )}

              {/* Bible Verse Section */}
              <Section className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                <Text className="text-blue-800 text-center italic m-0 text-sm mb-2">
                  💫 "Mejores son dos que uno; porque tienen mejor paga de su trabajo.
                  Y si cayeren, el uno levantará a su compañero."
                </Text>
                <Text className="text-blue-600 text-center font-medium m-0 text-xs">
                  - Eclesiastés 4:9-10
                </Text>
              </Section>

              <Hr className="border-gray-300 my-6"/>

              {/* Contact Information */}
              <Section className="bg-gray-50 rounded-lg p-4">
                <Heading className="text-gray-800 text-base font-semibold mb-3 m-0">
                  📞 Información de Contacto
                </Heading>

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

            </Section>

            {/* Footer */}
            <Footer churchName={churchName} />
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}