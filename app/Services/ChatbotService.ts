import axios, { AxiosInstance } from 'axios'
import Env from '@ioc:Adonis/Core/Env'

/**
 * Service untuk integrasi dengan API Chatbot Majadigi
 * Menangani komunikasi dengan API eksternal
 */
export default class ChatbotService {
  private client: AxiosInstance

  constructor() {
    // Setup axios instance dengan base URL dari env
    this.client = axios.create({
      baseURL: Env.get('MAJADIGI_API_URL'),
      timeout: 30000, // 30 detik timeout
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  /**
   * Mengirim pertanyaan ke API Majadigi
   * @param question - Pertanyaan dari user
   * @param additionalContext - Konteks tambahan (opsional)
   * @param sessionId - Session ID (opsional, akan di-generate jika tidak ada)
   * @returns Response dari API Majadigi
   */
  public async sendMessage(
    question: string,
    additionalContext: string = '',
    sessionId?: string
  ) {
    try {
      const endpoint = Env.get('MAJADIGI_API_ENDPOINT')
      
      // Request body sesuai dokumentasi API Majadigi
      const requestBody = {
        question,
        additional_context: additionalContext,
        session_id: sessionId || this.generateSessionId(),
      }

      // Kirim request ke API eksternal
      const response = await this.client.post(endpoint, requestBody)

      return {
        success: true,
        data: response.data,
      }
    } catch (error) {
      // Handle error dari API eksternal
      console.error('Error calling Majadigi API:', error)
      
      if (axios.isAxiosError(error) && error.response) {
        return {
          success: false,
          error: {
            status: error.response.status,
            message: error.response.data.message || 'Terjadi kesalahan pada API eksternal',
            data: error.response.data,
          },
        }
      }

      return {
        success: false,
        error: {
          status: 500,
          message: 'Gagal menghubungi API chatbot',
        },
      }
    }
  }

  /**
   * Generate session ID random jika tidak disediakan
   * @returns Random session ID
   */
  private generateSessionId(): string {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
}
