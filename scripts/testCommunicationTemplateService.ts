import {TemplateProcessor} from "@/lib/templateProcessor";

const template = {
  name: 'Bienvenida Usuario',
  type: 'email',
  entityType: 'user',
  subject: 'Bienvenido {{nombre}} {{apellido}}',
  content: `
    <Container style={{ padding: '20px' }}>
      <Heading>Hola {{nombre}}</Heading>
      <Text>Tu email es {{email}} y tu teléfono es {{telefono}}</Text>
      <Button 
        href="https://example.com" 
        style={{ color: "#61dafb", backgroundColor: "#000", padding: "12px 20px" }}
      >
        Click me
      </Button>
    </Container>
  `,
  locale: 'es'
};

// Renderizar (procesa variables Y convierte JSX a HTML)
async function test() {
  const result = await TemplateProcessor.render(template, {
    nombre: 'Juan',
    apellido: 'Perez',
    email: 'juanjose@gmail.com',
    telefono: '1234567890'
  });
  console.log(result.subject); // "Bienvenido Juan Perez"
  console.log(result.html);    // HTML completo con componentes de React Email renderizados
  console.log(result.missingVariables); // []
}

test()