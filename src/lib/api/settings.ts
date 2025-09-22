import {BaseApi} from './baseApi'

export type Settings = Record<string, string | number | boolean | object | null>

class SettingsApi extends BaseApi {
  async getConfig(): Promise<any> {
    // Devolvemos el cuerpo tal como viene; el consumidor hará el mapeo necesario
    return this.request<any>(`/settings/config`, { method: 'GET' })
  }
}

export const settingsApi = new SettingsApi('/api')
