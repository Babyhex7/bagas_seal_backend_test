/*
|--------------------------------------------------------------------------
| Kernel
|--------------------------------------------------------------------------
| Register middleware
*/

import Server from '@ioc:Adonis/Core/Server'

/*
|--------------------------------------------------------------------------
| Global Middleware
|--------------------------------------------------------------------------
| Middleware yang dijalankan untuk setiap request
*/
Server.middleware.register([
  () => import('@ioc:Adonis/Core/BodyParser'),
])

/*
|--------------------------------------------------------------------------
| Named Middleware
|--------------------------------------------------------------------------
| Middleware yang bisa dipanggil dengan nama
*/
Server.middleware.registerNamed({
  auth: () => import('App/Middleware/Auth'),
})
