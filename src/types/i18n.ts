import es from "@/lang/es.json";

/**
 * Extrae las rutas anidadas "modulo.seccion.clave" del archivo JSON de traducciones.
 * Evita la recursión infinita ignorando arrays y prototipos.
 */
type NestedKeys<T> = T extends (string | number | boolean | null | undefined)
  ? never
  : T extends readonly any[]
  ? never
  : T extends object
  ? {
      [K in keyof T & string]: T[K] extends readonly any[]
        ? K
        : T[K] extends Record<string, any>
        ? `${K}.${NestedKeys<T[K]>}`
        : K;
    }[keyof T & string]
  : never;

export type TranslationKey = NestedKeys<typeof es>;

