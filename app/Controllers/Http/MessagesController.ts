import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Message from 'App/Models/Message'

/**
 * Controller untuk menangani endpoint messages
 */
export default class MessagesController {
  /**
   * DELETE /api/messages/:uuid
   * Menghapus message tertentu
   */
  public async destroy({ params, response }: HttpContextContract) {
    try {
      // Cari message berdasarkan UUID
      const message = await Message.query()
        .where('uuid', params.uuid)
        .firstOrFail()

      // Hapus message
      await message.delete()

      return response.status(200).json({
        success: true,
        message: 'Message berhasil dihapus',
      })
    } catch (error) {
      console.error('Error deleting message:', error)
      
      return response.status(404).json({
        success: false,
        message: 'Message tidak ditemukan',
      })
    }
  }
}
