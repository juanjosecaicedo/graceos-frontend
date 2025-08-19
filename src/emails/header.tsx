import {Heading, Section, Text} from "@react-email/components";

export default function Header({logo, churchName}: {
  logo: string | null;
  churchName: string;
}) {
  return (
    <Section className="bg-white rounded-t-lg shadow-lg overflow-hidden">
      <Section className="bg-gradient-to-r from-purple-600 to-blue-600 px-8 py-6">
        <Heading className="text-gray-500 text-2xl font-bold text-center m-0 flex gap-1 justify-center">
          {logo ? <img src={logo} alt="Logo" className="inline-block h-10 mr-2"/> : <>🏛️</>}
          {churchName}
        </Heading>
        <Text className="text-gray-500 text-center mt-2 mb-0 text-sm">
          Donde la fe se encuentra con la comunidad
        </Text>
      </Section>
    </Section>
  )
}