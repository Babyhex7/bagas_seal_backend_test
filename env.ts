/*
|--------------------------------------------------------------------------
| Env Config
|--------------------------------------------------------------------------
| Konfigurasi environment variables
*/

import Env from '@ioc:Adonis/Core/Env'

export default Env.rules({
  HOST: Env.schema.string({ format: 'host' }),
  PORT: Env.schema.number(),
  APP_KEY: Env.schema.string(),
  APP_NAME: Env.schema.string(),
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  
  // Database
  DB_CONNECTION: Env.schema.string(),
  PG_HOST: Env.schema.string({ format: 'host' }),
  PG_PORT: Env.schema.number(),
  PG_USER: Env.schema.string(),
  PG_PASSWORD: Env.schema.string.optional(),
  PG_DB_NAME: Env.schema.string(),
  
  // API External
  MAJADIGI_API_URL: Env.schema.string({ format: 'url' }),
  MAJADIGI_API_ENDPOINT: Env.schema.string(),
  
  // Auth
  API_KEY: Env.schema.string(),
})
