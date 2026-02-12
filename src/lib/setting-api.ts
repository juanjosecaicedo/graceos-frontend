export class SettingApi {
  private static async request(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(endpoint, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Error desconocido' }))
      throw new Error(error.error || 'Error en la petición')
    }

    return response.json()
  }

  // Obtener múltiples configuraciones
  static async getMultiple(keys: string[]) {
    const keysParam = keys.join(',')
    return this.request(`/api/settings?keys=${encodeURIComponent(keysParam)}`)
  }

  // Obtener configuración de servicios
  static async getServicesConfig() {
    return this.request('/api/settings/services')
  }

  // Establecer múltiples configuraciones
  static async setMultiple(data: Record<string, any>) {
    return this.request('/api/settings', {
      method: 'POST',
      body: JSON.stringify({ action: 'setMultiple', data }),
    })
  }

  // Inicializar valores por defecto
  static async initializeDefaults() {
    return this.request('/api/settings', {
      method: 'POST',
      body: JSON.stringify({ action: 'initializeDefaults' }),
    })
  }

  // Limpiar cache
  static async clearCache() {
    return this.request('/api/settings', {
      method: 'POST',
      body: JSON.stringify({ action: 'clearCache' }),
    })
  }

  // Validar configuración
  static async validateChurchSetup() {
    return this.request('/api/settings/validate')
  }

  // Crear backup
  static async createBackup() {
    return this.request('/api/settings/backup')
  }

  // Restaurar backup
  static async restoreBackup(backupData: any) {
    return this.request('/api/settings/backup', {
      method: 'POST',
      body: JSON.stringify(backupData),
    })
  }

  // Obtener todas las definiciones
  static async getAllDefinitions() {
    return this.request('/api/settings')
  }

  // Siigo Metadata
  static async getSiigoMetadata(type?: string, params?: Record<string, string>) {
    let url = `/api/siigo/metadata?type=${type || ''}`;
    if (params) {
      const queryParams = new URLSearchParams(params).toString();
      url += `&${queryParams}`;
    }
    return this.request(url);
  }
}