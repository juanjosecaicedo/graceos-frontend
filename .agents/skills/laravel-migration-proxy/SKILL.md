---
name: laravel-migration-proxy
description: >
  Skill obligatorio para migrar y mantener API Routes de Next.js que consumen un backend Laravel.
  Úsalo siempre que el usuario mencione: migrar API routes a Laravel, refactorizar fetch/axios hacia
  Laravel, consumir endpoints Laravel desde Next.js, adaptar formularios o datos para una API Laravel,
  o corregir peticiones que van a un backend PHP/Laravel. También aplica cuando el usuario muestre
  código con camelCase que deba enviarse a Laravel, o cuando haya rutas en `src/app/api/` o
  `pages/api/` que hagan peticiones HTTP a un backend externo.
---

# Laravel Migration Proxy — Reglas Obligatorias

---

## ⛔ REGLAS ABSOLUTAS — NUNCA LAS IGNORES

Estas reglas se aplican a **todo** el código que generes o modifiques en este proyecto. No hay excepciones.

### REGLA 1 — Siempre usar la instancia Axios centralizada

**NUNCA** importes `axios` directamente.  
**SIEMPRE** importa la instancia desde `src/lib/api.ts` (o la ruta equivalente del proyecto).

```typescript
// ❌ PROHIBIDO
import axios from "axios";
const res = await axios.get("/users");

// ✅ CORRECTO
import api from "@/lib/api";
const res = await api.get("/users");
```

### REGLA 2 — Todo en snake_case: frontend y backend

**NUNCA** uses camelCase para enviar datos a Laravel ni para renderizar datos en UI.  
**SIEMPRE** convierte los datos de camelCase → snake_case antes de enviarlos a la API.  
**SIEMPRE** usa snake_case en la UI para los datos recibidos desde la API.

```typescript
// ❌ PROHIBIDO — enviar camelCase a Laravel
await api.post("/users", { firstName: "Juan", lastName: "Pérez", isActive: true });

// ✅ CORRECTO — convertir a snake_case antes de enviar
await api.post("/users", { first_name: "Juan", last_name: "Pérez", is_active: true });

// ❌ PROHIBIDO — renderizar con camelCase
<p>{user.firstName}</p>

// ✅ CORRECTO — renderizar con snake_case
<p>{user.first_name}</p>
```

### REGLA 3 — Sin validación Zod en API Routes

**NUNCA** agregues validación con Zod (ni ninguna otra librería de validación) dentro de `src/app/api/...` o `pages/api/...`.  
Laravel realiza todas las validaciones en el backend y devuelve los errores ya formateados y traducidos.

```typescript
// ❌ PROHIBIDO — validar en la API Route
const schema = z.object({ email: z.string().email() });
const parsed = schema.parse(body);

// ✅ CORRECTO — pasar los datos directamente a Laravel
const res = await api.post("/auth/login", body);
```

### REGLA 4 — No traduzcas ni formatees errores de Laravel

Laravel ya devuelve los mensajes de error **traducidos al idioma de la aplicación**.  
**NUNCA** reescribas, traduzcas ni formatees los mensajes de error que vienen del backend.  
Solo pásalos al cliente tal como llegan.

```typescript
// ❌ PROHIBIDO — reescribir errores de Laravel
catch (error) {
  return NextResponse.json({ message: "El correo ya está en uso" }, { status: 422 });
}

// ✅ CORRECTO — pasar el error de Laravel al cliente
catch (error) {
  if (axios.isAxiosError(error)) {
    return NextResponse.json(
      error.response?.data,
      { status: error.response?.status ?? 500 }
    );
  }
  return NextResponse.json({ message: "Error interno" }, { status: 500 });
}
```

### REGLA 5 — No validar datos de respuesta de la API

**NUNCA** valides ni transformes los datos que llegan como respuesta desde Laravel, ni en las API Routes ni en el frontend.  
Laravel garantiza la estructura y los tipos de los datos devueltos. Confía en ellos directamente.

```typescript
// ❌ PROHIBIDO — validar la respuesta de Laravel
const schema = z.object({ id: z.number(), name: z.string() });
const parsed = schema.parse(data);

// ❌ PROHIBIDO — inspeccionar o transformar la respuesta antes de usarla
const user = { id: data.id ?? null, name: data.name ?? "sin nombre" };

// ✅ CORRECTO — usar los datos directamente tal como los devuelve Laravel
const { data } = await api.get("/users/1");
return NextResponse.json(data);
```

---

## Patrones de implementación

### Patrón A — API Route proxy (App Router)

Estructura estándar para una API Route que actúa como proxy hacia Laravel:

```typescript
// src/app/api/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import api from "@/lib/api";
import axios from "axios";

export async function GET() {
  try {
    const { data } = await api.get("/users");
    // Los datos ya vienen en snake_case desde Laravel — no transformar
    return NextResponse.json(data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  // El body ya debe llegar en snake_case desde el cliente — no validar
  const body = await request.json();

  try {
    const { data } = await api.post("/users", body);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500,
      });
    }
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
```

### Patrón B — Formulario React que envía datos al API Route

Los datos del formulario **deben estar en snake_case** antes de enviarse:

```typescript
// ❌ PROHIBIDO — estado del formulario en camelCase
const [formData, setFormData] = useState({
  firstName: "",
  lastName: "",
  emailAddress: "",
});

// ✅ CORRECTO — estado del formulario en snake_case
const [formData, setFormData] = useState({
  first_name: "",
  last_name: "",
  email_address: "",
});

// ✅ CORRECTO — envío directo sin conversión
const handleSubmit = async () => {
  const res = await fetch("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData), // ya está en snake_case
  });
};
```

### Patrón C — Renderizado de datos recibidos de Laravel

Los datos de Laravel ya llegan en snake_case. Úsalos directamente:

```typescript
// ❌ PROHIBIDO — usar camelCase en UI
<div>
  <p>{user.firstName} {user.lastName}</p>
  <span>{user.createdAt}</span>
</div>

// ✅ CORRECTO — usar snake_case en UI
<div>
  <p>{user.first_name} {user.last_name}</p>
  <span>{user.created_at}</span>
</div>
```

### Patrón D — Instancia Axios de referencia (`src/lib/api.ts`)

Si el archivo no existe, créalo con esta configuración base:

```typescript
// src/lib/api.ts
import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_LARAVEL_API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export default api;
```

---

## Checklist de migración

Antes de entregar cualquier código, verifica cada punto:

- [ ] ¿Se usa `api` de `@/lib/api` en lugar de `axios` directo?
- [ ] ¿Todos los datos enviados a Laravel están en snake_case?
- [ ] ¿Todos los datos renderizados en la UI están en snake_case?
- [ ] ¿No hay validación Zod ni similar en las API Routes (ni en request ni en response)?
- [ ] ¿Los datos de respuesta de Laravel se usan directamente sin transformar ni validar?
- [ ] ¿Los errores de Laravel se pasan al cliente sin modificar?
- [ ] ¿Los nombres de variables de estado (useState) usan snake_case?
- [ ] ¿Las interfaces/tipos TypeScript usan snake_case?

---

## Tipos TypeScript — Convención de nombres

**SIEMPRE** define interfaces y types con propiedades en snake_case:

```typescript
// ❌ PROHIBIDO
interface User {
  userId: number;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: string;
}

// ✅ CORRECTO
interface User {
  user_id: number;
  first_name: string;
  last_name: string;
  is_active: boolean;
  created_at: string;
}
```
