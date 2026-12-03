export type TranslationParams = Record<string, string | number>;

/** Reemplaza los marcadores `:param` y `{param}` usados en los diccionarios. */
export function interpolate(message: string, params: TranslationParams) {
  return Object.entries(params).reduce(
    (result, [param, value]) =>
      result
        .replace(new RegExp(`:${param}`, "g"), String(value))
        .replace(new RegExp(`\\{${param}\\}`, "g"), String(value)),
    message,
  );
}

/** Separa "modulo.seccion.clave" en namespace ("modulo") y ruta interna. */
export function splitKey(key: string) {
  const [ns, ...path] = key.split(".");
  return { ns, path: path.join(".") };
}
