/*
|--------------------------------------------------------------------------
| Application Config
|--------------------------------------------------------------------------
| Konfigurasi dasar aplikasi
*/

import Env from '@ioc:Adonis/Core/Env'
import { LoggerConfig } from '@ioc:Adonis/Core/Logger'
import { ServerConfig } from '@ioc:Adonis/Core/Server'

export const appKey: string = Env.get('APP_KEY')
export const http: ServerConfig = {
  cookie: {},
  subdomainOffset: 2,
  trustProxy: (_address: string, _distance: number) => true,
  generateRequestId: true,
  allowMethodSpoofing: false,
  etag: false,
  jsonpCallbackName: 'callback',
}

export const logger: LoggerConfig = {
  name: Env.get('APP_NAME'),
  enabled: true,
  level: Env.get('LOG_LEVEL', 'info'),
  prettyPrint: Env.get('NODE_ENV') === 'development',
}
