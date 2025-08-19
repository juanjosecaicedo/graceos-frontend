import {Section, Text} from "@react-email/components";

export default function Footer({churchName}: {
  churchName: string;
}) {
  return (
    <Section className="bg-gray-800 rounded-b-lg px-8 py-6 shadow-lg">
      <Text className="text-gray-300 text-center text-xs m-0 mb-2">
        🙏 Este mensaje fue enviado automáticamente desde el sistema de {churchName}
      </Text>
      <Text className="text-gray-400 text-center text-xs m-0">
        Si tienes preguntas, no dudes en contactarnos.
      </Text>
    </Section>
  )
}