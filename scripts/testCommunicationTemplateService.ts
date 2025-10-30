
import { TemplateProcessor } from "@/lib/templateProcessor";

const template = {
  name: 'Bienvenida Usuario',
  type: 'email',
  entityType: 'user',
  subject: 'Bienvenido {{nombre}} {{apellido}}',
  content: 'Hola {{nombre}}, tu email es {{email}} y tu teléfono es {{telefono}}',
  locale: 'es'
};
const result = TemplateProcessor.process(template, { nombre: 'Juan', apellido: 'Perez', email: 'juanjose@gmail.com', telefono: '1234567890' });
console.log(result);