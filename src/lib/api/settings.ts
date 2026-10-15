import {BaseApi} from './baseApi'

export type Settings = Record<string, string | number | boolean | object | null>

class SettingsApi extends BaseApi {
  async getConfig(): Promise<unknown> {
    // Devolvemos el cuerpo tal como viene; el consumidor hará el mapeo necesario
    return this.request<unknown>(`/settings/config`, { method: 'GET' })
  }
}

export const settingsApi = new SettingsApi('/api')
