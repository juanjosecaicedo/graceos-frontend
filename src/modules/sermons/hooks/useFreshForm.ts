import { useEffect } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

/**
 * Next conserva oculta la página que se deja (`cacheComponents`), con su formulario
 * lleno. Aquí se vacía al salir y, al volver, toma los datos guardados más
 * recientes sin pisar lo que la persona esté escribiendo.
 */
export function useFreshForm<T extends FieldValues, V extends FieldValues>(form: UseFormReturn<T, unknown, V>, getValues: () => T, version?: string) {
  const { reset } = form;

  useEffect(() => {
    reset(getValues(), { keepDirtyValues: true });
    // `version` cambia cuando cambian los datos guardados.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset, version]);

  useEffect(() => () => reset(getValues()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reset]);
}
