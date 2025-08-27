// emails/new-appointment.tsx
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

interface EmailAppointmentProps {
  logo?: string | null;
  title?: string;
  date?: string;
  time?: string;
  location?: string;
  type?: 'consejeria' | 'visita' | 'reunion' | 'oracion' | string;
  person?: string;
  pastorName?: string;
  channel?: 'presencial' | 'online' | string | null;
  meetingLink?: string | null;
  customMessage?: string;
  churchName?: string;
  contactEmail?: string | null;
  contactPhone?: string | null;
}

export default function EmailAppointment(
  {
    logo = null,
    title = "Nueva Cita",
    date = new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    time = "7:00 PM",
    location = "Oficina Pastoral",
    type = 'consejeria',
    person,
    pastorName,
    channel = 'presencial',
    meetingLink = null,
    customMessage,
    churchName = "Administración Iglesia",
    contactEmail = null,
    contactPhone = null
  }: EmailAppointmentProps) {

  const typeLabel = (t?: string) => {
    switch (t) {
      case 'consejeria': return 'Consejería';
      case 'visita': return 'Visita';
      case 'reunion': return 'Reunión';
      case 'oracion': return 'Oración';
      default: return 'Cita';
    }
  }

  const isOnline = channel === 'online';

  return (
    <Html lang="es" dir="ltr">
      <Head/>
      <Tailwind>
        <Body className="bg-gray-100 font-sans">
          <Container className="mx-auto py-8 px-4 max-w-2xl">

            {/* Header */}
            <Header churchName={churchName} logo={logo} />

            {/* Main Content */}
            <Section className="bg-white px-8 py-6 shadow-lg">
              <Section className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <Heading className="text-blue-800 text-xl font-bold text-center m-0 mb-2">
                  📅 Confirmación de Cita
                </Heading>
                <Text className="text-gray-600 text-center m-0 text-sm">
                  Se ha programado una nueva {typeLabel(type).toLowerCase()}.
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

              {/* Appointment Details */}
              <Section className="border border-gray-200 rounded-lg p-6 mb-6 bg-gray-50">
                <Heading className="text-gray-800 text-lg font-semibold mb-4 m-0">
                  📋 Detalles de la Cita
                </Heading>

                <Section className="mb-3">
                  <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-28">📝 Título:</Text>
                  <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{title}</Text>
                </Section>

                <Section className="mb-3">
                  <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-28">🎯 Tipo:</Text>
                  <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{typeLabel(type)}</Text>
                </Section>

                {person && (
                  <Section className="mb-3">
                    <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-28">👤 Persona:</Text>
                    <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{person}</Text>
                  </Section>
                )}

                {pastorName && (
                  <Section className="mb-3">
                    <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-28">🧑‍⚖️ Pastor:</Text>
                    <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{pastorName}</Text>
                  </Section>
                )}

                <Section className="mb-3">
                  <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-28">📅 Fecha:</Text>
                  <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{date}</Text>
                </Section>

                <Section className="mb-3">
                  <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-28">🕐 Hora:</Text>
                  <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{time}</Text>
                </Section>

                <Section className="mb-3">
                  <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-28">📍 Modalidad:</Text>
                  <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{isOnline ? 'Online' : 'Presencial'}</Text>
                </Section>

                <Section className="mb-3">
                  <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-28">📌 Lugar:</Text>
                  <Text className="text-gray-900 m-0 text-sm font-medium inline-block ml-4">{location}</Text>
                </Section>

                {isOnline && meetingLink && (
                  <Section className="mb-3">
                    <Text className="text-gray-700 font-semibold m-0 text-sm inline-block w-28">🔗 Enlace:</Text>
                    <Link href={meetingLink} className="text-blue-600 underline ml-4">{meetingLink}</Link>
                  </Section>
                )}
              </Section>

              {/* Call to Action */}
              <Section className="text-center mb-6">
                <Button
                  href={`${process.env.FRONTEND_URL || 'https://iglesia.com'}/citas`}
                  className={`bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg no-underline inline-block shadow-lg`}
                >
                  📖 Ver Citas
                </Button>
              </Section>

              {/* Verse */}
              <Section className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                <Text className="text-blue-800 text-center italic m-0 text-sm mb-2">
                  "Clama a mí, y yo te responderé, y te enseñaré cosas grandes y ocultas que tú no conoces."
                </Text>
                <Text className="text-blue-600 text-center font-medium m-0 text-xs">
                  - Jeremías 33:3
                </Text>
              </Section>

              <Hr className="border-gray-300 my-6"/>

              {/* Contact */}
              {(contactEmail || contactPhone) && (
                <Section className="bg-gray-50 rounded-lg p-4">
                  <Heading className="text-gray-800 text-base font-semibold mb-3 m-0">
                    📞 Información de Contacto
                  </Heading>
                  {contactEmail && (
                    <Section className="mb-2">
                      <Text className="text-gray-600 m-0 text-sm">
                        ✉️ Email:
                        <Link href={`mailto:${contactEmail}`} className="text-blue-600 underline ml-1">
                          {contactEmail}
                        </Link>
                      </Text>
                    </Section>
                  )}
                  {contactPhone && (
                    <Section>
                      <Text className="text-gray-600 m-0 text-sm">
                        📱 Teléfono:
                        <Link href={`tel:${contactPhone}`} className="text-blue-600 underline ml-1">
                          {contactPhone}
                        </Link>
                      </Text>
                    </Section>
                  )}
                </Section>
              )}

            </Section>

            {/* Footer */}
            <Footer churchName={churchName} />
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
