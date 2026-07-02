// Tipos para configuración
interface TimeAgoOptions {
  locale?: 'es' | 'en';
  showSeconds?: boolean;
  maxUnit?: 'minute' | 'hour' | 'day' | 'month' | 'year';
}

// Tipos para las strings de localización
type UnitNames = 'second' | 'minute' | 'hour' | 'day' | 'month' | 'year';

interface LocaleStrings {
  ago: string;
  justNow: string;
  future: string;
  units: Record<UnitNames, { singular: string; plural: string }>;
}

// Configuración de textos por idioma
const LOCALE_STRINGS: Record<'es' | 'en', LocaleStrings> = {
  es: {
    ago: 'Hace',
    justNow: 'Ahora mismo',
    future: 'En el futuro',
    units: {
      second: {singular: 'segundo', plural: 'segundos'},
      minute: {singular: 'minuto', plural: 'minutos'},
      hour: {singular: 'hora', plural: 'horas'},
      day: {singular: 'día', plural: 'días'},
      month: {singular: 'mes', plural: 'meses'},
      year: {singular: 'año', plural: 'años'}
    }
  },
  en: {
    ago: '',
    justNow: 'Just now',
    future: 'In the future',
    units: {
      second: {singular: 'second', plural: 'seconds'},
      minute: {singular: 'minute', plural: 'minutes'},
      hour: {singular: 'hour', plural: 'hours'},
      day: {singular: 'day', plural: 'days'},
      month: {singular: 'month', plural: 'months'},
      year: {singular: 'year', plural: 'years'}
    }
  }
};

/**
 * Convierte una fecha en un string relativo (ej: "Hace 2 horas")
 *
 * @param date - La fecha a convertir (Date object, string ISO, o timestamp)
 * @param options - Opciones de configuración
 * @returns String con el tiempo relativo
 *
 * @example
 * getTimeAgo(new Date(Date.now() - 3600000)) // "Hace 1 hora"
 * getTimeAgo("2024-01-01", { locale: 'en' }) // "11 months ago"
 */
export function getTimeAgo(
  date: Date | string | number,
  options: TimeAgoOptions = {}
): string {
  const {
    locale = 'es',
    showSeconds = false,
    maxUnit = 'year'
  } = options;

  // Validar y convertir la fecha
  const inputDate = parseDate(date);
  if (!inputDate || isNaN(inputDate.getTime())) {
    throw new Error('Fecha inválida proporcionada');
  }

  const now = new Date();
  const diffInMs = now.getTime() - inputDate.getTime();

  // Manejar fechas futuras
  if (diffInMs < 0) {
    return LOCALE_STRINGS[locale].future;
  }

  const strings = LOCALE_STRINGS[locale];

  // Convertir a segundos
  const diffInSeconds = Math.floor(diffInMs / 1000);

  // Menos de 10 segundos = "Ahora mismo"
  if (diffInSeconds < 10) {
    return strings.justNow;
  }

  // Definir umbrales y cálculos más precisos
  const timeUnits: Array<{
    name: UnitNames;
    seconds: number;
    calculate: () => number;
  }> = [
    {
      name: 'year',
      seconds: 31536000, // 365 días
      calculate: () => calculateYearsDiff(inputDate, now)
    },
    {
      name: 'month',
      seconds: 2628000, // 30.44 días promedio
      calculate: () => calculateMonthsDiff(inputDate, now)
    },
    {
      name: 'day',
      seconds: 86400,
      calculate: () => Math.floor(diffInSeconds / 86400)
    },
    {
      name: 'hour',
      seconds: 3600,
      calculate: () => Math.floor(diffInSeconds / 3600)
    },
    {
      name: 'minute',
      seconds: 60,
      calculate: () => Math.floor(diffInSeconds / 60)
    },
    {
      name: 'second',
      seconds: 1,
      calculate: () => diffInSeconds
    }
  ];

  // Encontrar la unidad apropiada
  for (const unit of timeUnits) {
    // Saltar segundos si no están habilitados
    if (unit.name === 'second' && !showSeconds) continue;

    // Respetar la unidad máxima
    const maxUnitIndex = timeUnits.findIndex(u => u.name === maxUnit);
    const currentUnitIndex = timeUnits.findIndex(u => u.name === unit.name);
    if (currentUnitIndex < maxUnitIndex) continue;

    if (diffInSeconds >= unit.seconds) {
      const value = unit.calculate();

      if (value > 0) {
        return formatTimeString(value, unit.name, locale, strings);
      }
    }
  }

  // Fallback
  return strings.justNow;
}

/**
 * Parsea diferentes tipos de entrada de fecha
 */
function parseDate(date: Date | string | number): Date | null {
  try {
    if (date instanceof Date) {
      return date;
    }
    if (typeof date === 'string' || typeof date === 'number') {
      return new Date(date);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Calcula la diferencia en años de manera más precisa
 */
function calculateYearsDiff(startDate: Date, endDate: Date): number {
  let years = endDate.getFullYear() - startDate.getFullYear();

  // Ajustar si aún no se ha cumplido el aniversario este año
  const monthDiff = endDate.getMonth() - startDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && endDate.getDate() < startDate.getDate())) {
    years--;
  }

  return years;
}

/**
 * Calcula la diferencia en meses de manera más precisa
 */
function calculateMonthsDiff(startDate: Date, endDate: Date): number {
  const yearsDiff = endDate.getFullYear() - startDate.getFullYear();
  const monthsDiff = endDate.getMonth() - startDate.getMonth();
  let totalMonths = yearsDiff * 12 + monthsDiff;

  // Ajustar si aún no se ha cumplido el día del mes
  if (endDate.getDate() < startDate.getDate()) {
    totalMonths--;
  }

  return totalMonths;
}

/**
 * Formatea el string final con pluralización correcta
 */
function formatTimeString(
  value: number,
  unit: UnitNames,
  locale: 'es' | 'en',
  strings: LocaleStrings
): string {
  const unitText = value === 1
    ? strings.units[unit].singular
    : strings.units[unit].plural;

  if (locale === 'es') {
    return `${strings.ago} ${value} ${unitText}`;
  } else {
    return `${value} ${unitText} ago`;
  }
}

// Función helper para uso común con configuración por defecto
export const getTimeAgoSimple = (date: Date | string | number): string =>
  getTimeAgo(date);

// Función helper para inglés
export const getTimeAgoEnglish = (date: Date | string | number): string =>
  getTimeAgo(date, {locale: 'en'});

// Hook personalizado para Next.js con actualización automática
export function useTimeAgo(
  date: Date | string | number,
  options: TimeAgoOptions & { updateInterval?: number } = {}
) {
  const {updateInterval: _updateInterval = 60000, ...timeAgoOptions} = options;

  // En un hook real, usarías useState y useEffect
  // Esta es la lógica base que podrías usar:
  const getUpdatedTimeAgo = () => getTimeAgo(date, timeAgoOptions);

  return getUpdatedTimeAgo();
}

export function dateToString(
  dateStr?: string,
  locales: string | string[] = "es-ES",
  options: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
  }) {
  if (!dateStr) return ""
  try {
    const d = new Date(dateStr)
    return new Intl.DateTimeFormat(locales, options).format(d)
  } catch {
    return dateStr
  }
}

// Ejemplo de uso con diferentes configuraciones
export const examples = {
  basic: () => getTimeAgo(new Date(Date.now() - 3600000)),
  english: () => getTimeAgo(new Date(Date.now() - 7200000), {locale: 'en'}),
  withSeconds: () => getTimeAgo(new Date(Date.now() - 45000), {showSeconds: true}),
  maxDays: () => getTimeAgo(new Date(Date.now() - 86400000 * 45), {maxUnit: 'day'})
};