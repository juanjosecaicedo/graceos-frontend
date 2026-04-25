import { coreConfigDataService } from "@/services/coreConfigDataService";

export interface ConfigValue {
  string: string;
  number: number;
  boolean: boolean;
  json: any;
}

export type ConfigType = keyof ConfigValue;

export interface ConfigDefinition {
  key: string;
  type: ConfigType;
  defaultValue: any;
  description?: string;
  validation?: (value: any) => boolean;
  required?: boolean;
}

/**
 * Gestor centralizado de configuración para el sistema de administración de iglesia
 */
export class ConfigManager {
  private cache: Map<string, any> = new Map();
  private cacheExpiry: Map<string, number> = new Map();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutos en ms

  // Configuraciones predefinidas del sistema de iglesia
  private readonly CONFIG_DEFINITIONS: ConfigDefinition[] = [
    // Configuración general de la iglesia
    {
      key: 'app_name',
      type: 'string',
      defaultValue: 'Mi Iglesia',
      description: 'Nombre de la iglesia',
      required: true
    },
    {
      key: 'app_favicon',
      type: 'string',
      defaultValue: null,
      description: 'Favicon de la iglesia',
      required: true
    },
    {
      key: 'app_logo',
      type: 'string',
      defaultValue: null,
      description: 'Logo de la iglesia',
      required: true
    },
    {
      key: 'app_banner',
      type: 'string',
      defaultValue: null,
      description: 'Banner de la iglesia',
      required: true
    },
    {
      key: 'app_address',
      type: 'string',
      defaultValue: '',
      description: 'Dirección de la iglesia'
    },
    {
      key: 'app_phone',
      type: 'string',
      defaultValue: '',
      description: 'Teléfono de la iglesia'
    },
    {
      key: 'app_email',
      type: 'string',
      defaultValue: '',
      description: 'Email de contacto de la iglesia'
    },
    {
      key: 'app_website',
      type: 'string',
      defaultValue: '',
      description: 'Sitio web de la iglesia'
    },
    {
      key: 'media_gallery_folder',
      type: 'number',
      defaultValue: null,
      description: 'Carpeta de medios de la iglesia'
    },

    // Configuración de servicios
    {
      key: 'services_sunday_time',
      type: 'string',
      defaultValue: '10:00',
      description: 'Hora del servicio dominical'
    },
    {
      key: 'services_midweek_time',
      type: 'string',
      defaultValue: '19:00',
      description: 'Hora del servicio de mitad de semana'
    },
    {
      key: 'services_prayer_time',
      type: 'string',
      defaultValue: '06:00',
      description: 'Hora de oración matutina'
    },

    // Configuración de membresía
    {
      key: 'membership_auto_approve',
      type: 'boolean',
      defaultValue: false,
      description: 'Aprobar automáticamente nuevos miembros'
    },
    {
      key: 'membership_require_baptism',
      type: 'boolean',
      defaultValue: true,
      description: 'Requerir bautismo para membresía completa'
    },
    {
      key: 'membership_min_age',
      type: 'number',
      defaultValue: 12,
      description: 'Edad mínima para membresía',
      validation: (value) => value >= 0 && value <= 100
    },

    // Configuración de finanzas
    {
      key: 'finance_currency',
      type: 'string',
      defaultValue: 'COP',
      description: 'Moneda utilizada'
    },
    {
      key: 'finance_tithe_percentage',
      type: 'number',
      defaultValue: 10,
      description: 'Porcentaje de diezmo sugerido',
      validation: (value) => value >= 0 && value <= 100
    },
    {
      key: 'finance_enable_online_donations',
      type: 'boolean',
      defaultValue: false,
      description: 'Habilitar donaciones en línea'
    },

    // Configuración de notificaciones
    {
      key: 'notifications_email_enabled',
      type: 'boolean',
      defaultValue: true,
      description: 'Habilitar notificaciones por email'
    },
    {
      key: 'notifications_sms_enabled',
      type: 'boolean',
      defaultValue: false,
      description: 'Habilitar notificaciones por SMS'
    },
    {
      key: 'notifications_whatsapp_enabled',
      type: 'boolean',
      defaultValue: false,
      description: 'Habilitar notificaciones por WhatsApp'
    },

    // Configuración del sistema
    {
      key: 'system_timezone',
      type: 'string',
      defaultValue: 'America/Bogota',
      description: 'Zona horaria del sistema'
    },
    {
      key: 'system_language',
      type: 'string',
      defaultValue: 'es',
      description: 'Idioma del sistema'
    },
    {
      key: 'system_date_format',
      type: 'string',
      defaultValue: 'DD/MM/YYYY',
      description: 'Formato de fecha'
    },
    {
      key: 'system_max_upload_size',
      type: 'number',
      defaultValue: 5242880, // 5MB
      description: 'Tamaño máximo de archivo en bytes'
    },
    {
      key: 'finance_siigo_config',
      type: 'json',
      defaultValue: {
        username: '',
        access_key: '',
        environment: 'PRUEBAS',
        partner_id: 'AntigravityIntegration'
      },
      description: 'Configuración de integración con Siigo'
    },

    // Configuración de seguridad
    {
      key: 'security_two_factor_auth',
      type: 'boolean',
      defaultValue: false,
      description: 'Habilitar autenticación de dos factores'
    },
    {
      key: 'security_session_timeout',
      type: 'number',
      defaultValue: 30,
      description: 'Tiempo de sesión en minutos',
      validation: (value) => value >= 1 && value <= 1440
    },
    {
      key: 'security_password_expiry',
      type: 'number',
      defaultValue: 90,
      description: 'Días hasta expiración de contraseña',
      validation: (value) => value >= 0 && value <= 365
    },
    {
      key: 'security_login_attempts',
      type: 'number',
      defaultValue: 5,
      description: 'Intentos de login permitidos antes de bloqueo',
      validation: (value) => value >= 1 && value <= 20
    },
    {
      key: 'security_audit_log',
      type: 'boolean',
      defaultValue: true,
      description: 'Habilitar registro de auditoría'
    },

  ];

  /**
   * Obtiene un valor de configuración con tipo seguro
   */
  async get<T extends ConfigType>(key: string, type: T): Promise<ConfigValue[T] | null> {
    try {
      // Verificar cache primero
      if (this.isCacheValid(key)) {
        return this.cache.get(key);
      }

      const value = await coreConfigDataService.getByName(key);

      if (value === null) {
        // Buscar valor por defecto
        const definition = this.CONFIG_DEFINITIONS.find(def => def.key === key);
        if (definition) {
          const defaultValue = this.convertValue(definition.defaultValue, type);
          this.setCacheValue(key, defaultValue);
          return defaultValue;
        }
        return null;
      }

      const convertedValue = this.convertValue(value, type);
      this.setCacheValue(key, convertedValue);
      return convertedValue;
    } catch (error) {
      console.error(`Error getting config ${key}:`, error);
      return null;
    }
  }

  /**
   * Obtiene un valor de configuración como string
   */
  async getString(key: string): Promise<string | null> {
    return this.get(key, 'string');
  }

  /**
   * Obtiene un valor de configuración como número
   */
  async getNumber(key: string): Promise<number | null> {
    return this.get(key, 'number');
  }

  /**
   * Obtiene un valor de configuración como boolean
   */
  async getBoolean(key: string): Promise<boolean | null> {
    return this.get(key, 'boolean');
  }

  /**
   * Obtiene un valor de configuración como JSON
   */
  async getJson(key: string): Promise<any | null> {
    return this.get(key, 'json');
  }

  /**
   * Establece un valor de configuración
   */
  async set(key: string, value: any): Promise<boolean> {
    try {
      // Validar si existe definición
      const definition = this.CONFIG_DEFINITIONS.find(def => def.key === key);
      if (definition) {
        // Validar tipo
        const convertedValue = this.convertValue(value, definition.type);

        // Validar con función de validación personalizada
        if (definition.validation && !definition.validation(convertedValue)) {
          throw new Error(`Validation failed for config ${key}`);
        }

        value = convertedValue;
      }

      const stringValue = this.valueToString(value);
      await coreConfigDataService.createOrUpdate(key, stringValue);

      // Actualizar cache
      this.setCacheValue(key, value);

      return true;
    } catch (error) {
      console.error(`Error setting config ${key}:`, error);
      return false;
    }
  }

  /**
   * Obtiene múltiples configuraciones de una vez
   */
  async getMultiple(keys: string[]): Promise<Record<string, any>> {
    const configs = await coreConfigDataService.getMultipleByNames(keys);
    const result: Record<string, any> = {};

    for (const [key, value] of Object.entries(configs)) {
      if (value !== null) {
        const definition = this.CONFIG_DEFINITIONS.find(def => def.key === key);
        const type = definition?.type || 'string';
        result[key] = this.convertValue(value, type);
      } else {
        // Usar valor por defecto si existe
        const definition = this.CONFIG_DEFINITIONS.find(def => def.key === key);
        if (definition) {
          result[key] = definition.defaultValue;
        } else {
          result[key] = null;
        }
      }
    }

    return result;
  }

  /**
   * Actualiza múltiples configuraciones
   */
  async setMultiple(configs: Record<string, any>): Promise<boolean> {
    try {
      const configArray = Object.entries(configs).map(([name, value]) => ({
        name,
        value: this.valueToString(value)
      }));

      await coreConfigDataService.bulkCreateOrUpdate(configArray);

      // Actualizar cache
      Object.entries(configs).forEach(([key, value]) => {
        this.setCacheValue(key, value);
      });

      return true;
    } catch (error) {
      console.error('Error setting multiple configs:', error);
      return false;
    }
  }

  /**
   * Obtiene todas las configuraciones de la iglesia
   */
  async getChurchConfig() {
    const churchKeys = this.CONFIG_DEFINITIONS
      .filter(def => def.key.startsWith('church.'))
      .map(def => def.key);

    return this.getMultiple(churchKeys);
  }

  /**
   * Obtiene configuraciones de servicios
   */
  async getServicesConfig() {
    const serviceKeys = this.CONFIG_DEFINITIONS
      .filter(def => def.key.startsWith('services.'))
      .map(def => def.key);

    return this.getMultiple(serviceKeys);
  }

  /**
   * Obtiene configuraciones de sistema
   */
  async getSystemConfig() {
    const systemKeys = this.CONFIG_DEFINITIONS
      .filter(def => def.key.startsWith('system.'))
      .map(def => def.key);

    return this.getMultiple(systemKeys);
  }

  /**
   * Inicializa configuraciones por defecto
   */
  async initializeDefaults(): Promise<void> {
    const existingConfigs = await coreConfigDataService.getMultipleByNames(
      this.CONFIG_DEFINITIONS.map(def => def.key)
    );

    const missingConfigs = this.CONFIG_DEFINITIONS
      .filter(def => def.required && existingConfigs[def.key] === null)
      .map(def => ({
        name: def.key,
        value: this.valueToString(def.defaultValue)
      }));

    if (missingConfigs.length > 0) {
      await coreConfigDataService.bulkCreateOrUpdate(missingConfigs);
    }
  }

  /**
   * Limpia el cache
   */
  clearCache(): void {
    this.cache.clear();
    this.cacheExpiry.clear();
  }

  /**
   * Obtiene la definición de una configuración
   */
  getDefinition(key: string): ConfigDefinition | undefined {
    return this.CONFIG_DEFINITIONS.find(def => def.key === key);
  }

  /**
   * Obtiene todas las definiciones de configuración
   */
  getAllDefinitions(): ConfigDefinition[] {
    return [...this.CONFIG_DEFINITIONS];
  }

  // Métodos privados
  private isCacheValid(key: string): boolean {
    if (!this.cache.has(key)) return false;

    const expiry = this.cacheExpiry.get(key);
    if (!expiry || Date.now() > expiry) {
      this.cache.delete(key);
      this.cacheExpiry.delete(key);
      return false;
    }

    return true;
  }

  private setCacheValue(key: string, value: any): void {
    this.cache.set(key, value);
    this.cacheExpiry.set(key, Date.now() + this.CACHE_TTL);
  }

  private convertValue<T extends ConfigType>(value: any, type: T): ConfigValue[T] {
    switch (type) {
      case 'string':
        return String(value) as ConfigValue[T];
      case 'number':
        const num = Number(value);
        return (isNaN(num) ? 0 : num) as ConfigValue[T];
      case 'boolean':
        if (typeof value === 'boolean') return value as ConfigValue[T];
        if (typeof value === 'string') {
          return (value.toLowerCase() === 'true' || value === '1') as ConfigValue[T];
        }
        return Boolean(value) as ConfigValue[T];
      case 'json':
        if (typeof value === 'string') {
          try {
            return JSON.parse(value) as ConfigValue[T];
          } catch {
            return value as ConfigValue[T];
          }
        }
        return value as ConfigValue[T];
      default:
        return value as ConfigValue[T];
    }
  }

  private valueToString(value: any): string {
    if (typeof value === 'string') return value;
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }
}

// Instancia singleton del gestor de configuración
export const configManager = new ConfigManager();