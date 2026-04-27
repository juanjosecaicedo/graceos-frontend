export const tabsDocs = [
  {
    name: 'Html',
    value: 'html',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `
<Html lang="en" dir="ltr">
  <Button href="https://example.com" style={{ color: "#61dafb" }}>
    Click me
  </Button>
</Html>`
  },
  {
    name: 'Head',
    value: 'head',
    description: 'Add the component to your email template. Include children tags where needed',
    content: `
<Head>
  <title>My email title</title>
</Head>
    `
  },
  {
    name: 'Button',
    value: 'button',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `
<Button
  href="https://example.com"
  style={{ color: "#61dafb", padding: "10px 20px" }}>
  Click me
</Button>    
    `
  },
  {
    name: 'Container',
    value: 'container',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `
<Container>
  <Button href="https://example.com" style={{ color: "#61dafb" }}>
    Click me
  </Button>
</Container>
    `
  },
  {
    name: 'CodeInline',
    value: 'codeInline',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `
<CodeInline>@react-email/code-inline</CodeInline>
    `
  },
  {
    name: 'Column',
    value: 'column',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `
<Row>
  <Column>A</Column>
  <Column>B</Column>
  <Column>C</Column>
</Row>
    `
  },
  {
    name: 'Row',
    value: 'row',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `
<Section>
  <Row>
    <Column>A</Column>
  </Row>
  <Row>
    <Column>B</Column>
  </Row>
  <Row>
    <Column>C</Column>
  </Row>
</Section>
    `
  },
  {
    name: 'Font',
    value: 'font',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Esto aplica la fuente a todas las etiquetas dentro del correo. Ten en cuenta que no todos los clientes de correo electrónico admiten fuentes web; por eso es importante configurar `fallbackFontFamily`. Para ver todos los clientes de correo electrónico que admiten fuentes web, consulta [enlace/recurso].',
    content: `
<Html lang="en">
  <Head>
    <Font
      fontFamily="Roboto"
      fallbackFontFamily="Verdana"
      webFont={{
        url: "https://fonts.gstatic.com/s/roboto/v27/KFOmCnqEu92Fr1Mu4mxKKTU1Kg.woff2",
        format: "woff2",
      }}
      fontWeight={400}
      fontStyle="normal"
    />
  </Head>
</Html>
    `
  },
  {
    name: 'Heading',
    value: 'heading',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `
<Heading as="h2">Lorem ipsum</Heading>;
    `
  },
  {
    name: 'Hr',
    value: 'Hr',
    description: '',
    content: `<Hr />;`
  },
  {
    name: 'Image',
    value: 'image',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `<Img src="cat.jpg" alt="Cat" width="300" height="300" />`
  },
  {
    name: 'Link',
    value: 'link',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `<Link href="https://example.com">Example</Link>`
  },
  {
    name: 'Markdown',
    value: 'Markdown',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `
<Html lang="en" dir="ltr">
  <Markdown
    markdownCustomStyles={{
      h1: { color: "red" },
      h2: { color: "blue" },
      codeInline: { background: "grey" },
    }}
    markdownContainerStyles={{
      padding: "12px",
      border: "solid 1px black",
    }}
  >{\`# Hello, World!\`}</Markdown>

  {/* O */}

  <Markdown children={\`# This is a ~~strikethrough~~\`} />
</Html>
    `
  },
  {
    name: 'Section',
    value: 'section',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `
{/* Una simple \`sección\` */}
<Section>
  <Text>Hello World</Text>
</Section>

{/* Formateado con \`filas\` y\` columnas\` */}
 <Section>
  <Row>
    <Column>Column 1, Row 1</Column>
    <Column>Column 2, Row 1</Column>
  </Row>
  <Row>
    <Column>Column 1, Row 2</Column>
    <Column>Column 2, Row 2</Column>
  </Row>
</Section>
    `
  },
  {
    name: 'Text',
    value: 'text',
    description: 'Agrega el componente a tu plantilla de correo electrónico. Incluye estilos donde sea necesario.',
    content: `<Text>Lorem ipsum</Text>`
  },

]