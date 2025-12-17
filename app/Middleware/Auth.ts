import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Env from '@ioc:Adonis/Core/Env'

/**
 * Middleware untuk Basic Authorization menggunakan API Key
 * Memeriksa API Key di header request
 */
export default class Auth {
  public async handle(
    { request, response }: HttpContextContract,
    next: () => Promise<void>
  ) {
    // Ambil API key dari header (support 2 format)
    const apiKeyFromBearer = request.header('Authorization')?.replace('Bearer ', '')
    const apiKeyFromHeader = request.header('X-API-Key')
    
    const providedApiKey = apiKeyFromBearer || apiKeyFromHeader

    // Ambil API key yang valid dari env
    const validApiKey = Env.get('API_KEY')

    // Validasi API key
    if (!providedApiKey || providedApiKey !== validApiKey) {
      return response.status(401).json({
        success: false,
        message: 'Unauthorized: API Key tidak valid',
      })
    }

    // Lanjutkan ke handler berikutnya
    await next()
  }
}
