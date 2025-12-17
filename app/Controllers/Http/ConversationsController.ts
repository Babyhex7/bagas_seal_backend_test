import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Conversation from 'App/Models/Conversation'
import Message from 'App/Models/Message'
import CreateQuestionValidator from 'App/Validators/CreateQuestionValidator'
import GetConversationsValidator from 'App/Validators/GetConversationsValidator'
import ChatbotService from 'App/Services/ChatbotService'
import Database from '@ioc:Adonis/Lucid/Database'

/**
 * Controller untuk menangani endpoint conversations
 */
export default class ConversationsController {
  private chatbotService: ChatbotService

  constructor() {
    this.chatbotService = new ChatbotService()
  }

  /**
   * POST /api/questions
   * Mengirim pertanyaan ke chatbot dan menyimpan conversation
   */
  public async createQuestion({ request, response }: HttpContextContract) {
    // Validasi input
    const payload = await request.validate(CreateQuestionValidator)

    // Gunakan transaction untuk atomicity
    const trx = await Database.transaction()

    try {
      // Kirim pertanyaan ke API eksternal
      const apiResponse = await this.chatbotService.sendMessage(
        payload.question,
        payload.additional_context || '',
        payload.session_id
      )

      if (!apiResponse.success) {
        await trx.rollback()
        return response.status(apiResponse.error?.status || 500).json({
          success: false,
          message: apiResponse.error?.message || 'Terjadi kesalahan pada API eksternal',
        })
      }

      // Ambil data dari response API
      const { data } = apiResponse.data
      const botMessage = data.message[0]?.text || 'Tidak ada response'
      const sessionId = data.sessionId || payload.session_id

      // Buat conversation baru
      const conversation = await Conversation.create(
        {
          sessionId: sessionId,
          lastMessage: botMessage,
        },
        { client: trx }
      )

      // Simpan pesan dari user
      const userMessage = await Message.create(
        {
          conversationId: conversation.id,
          senderType: 'user',
          message: payload.question,
          metadata: null,
        },
        { client: trx }
      )

      // Simpan pesan dari bot
      const botMessageRecord = await Message.create(
        {
          conversationId: conversation.id,
          senderType: 'bot',
          message: botMessage,
          metadata: {
            properties: botMessage.properties || {},
            suggest_links: botMessage.suggest_links || [],
            flow_id: botMessage.flow_id || null,
          },
        },
        { client: trx }
      )

      await trx.commit()

      // Return response
      return response.status(200).json({
        success: true,
        data: {
          conversation: {
            uuid: conversation.uuid,
            session_id: conversation.sessionId,
            last_message: conversation.lastMessage,
            created_at: conversation.createdAt,
          },
          messages: [
            {
              uuid: userMessage.uuid,
              sender_type: userMessage.senderType,
              message: userMessage.message,
              created_at: userMessage.createdAt,
            },
            {
              uuid: botMessageRecord.uuid,
              sender_type: botMessageRecord.senderType,
              message: botMessageRecord.message,
              metadata: botMessageRecord.metadata,
              created_at: botMessageRecord.createdAt,
            },
          ],
        },
      })
    } catch (error) {
      await trx.rollback()
      console.error('Error creating question:', error)
      
      return response.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memproses pertanyaan',
      })
    }
  }

  /**
   * GET /api/conversations
   * Menampilkan semua conversation dengan filter & pagination
   */
  public async index({ request, response }: HttpContextContract) {
    try {
      // Validasi query params
      const qs = await request.validate(GetConversationsValidator)

      // Default pagination
      const page = qs.page || 1
      const limit = qs.limit || 10

      // Query builder
      const query = Conversation.query()

      // Filter berdasarkan search (cari di last_message atau session_id)
      if (qs.search) {
        query.where((builder: any) => {
          builder
            .where('last_message', 'ILIKE', `%${qs.search}%`)
            .orWhere('session_id', 'ILIKE', `%${qs.search}%`)
        })
      }

      // Filter berdasarkan session_id
      if (qs.session_id) {
        query.where('session_id', qs.session_id)
      }

      // Filter berdasarkan tanggal
      if (qs.date_from) {
        query.where('created_at', '>=', qs.date_from.toSQLDate()!)
      }
      if (qs.date_to) {
        query.where('created_at', '<=', qs.date_to.toSQLDate()!)
      }

      // Tambahkan count messages menggunakan withCount
      query.withCount('messages', (countQuery: any) => {
        countQuery.as('message_count')
      })

      // Order by created_at descending
      query.orderBy('created_at', 'desc')

      // Paginate
      const conversations = await query.paginate(page, limit)

      return response.status(200).json({
        success: true,
        data: conversations.all(),
        meta: conversations.getMeta(),
      })
    } catch (error) {
      console.error('Error fetching conversations:', error)
      
      return response.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data conversations',
      })
    }
  }

  /**
   * GET /api/conversations/:uuid
   * Menampilkan detail conversation beserta semua messages
   */
  public async show({ params, response }: HttpContextContract) {
    try {
      // Cari conversation berdasarkan UUID
      const conversation = await Conversation.query()
        .where('uuid', params.uuid)
        .preload('messages', (messagesQuery: any) => {
          messagesQuery.orderBy('created_at', 'asc')
        })
        .firstOrFail()

      return response.status(200).json({
        success: true,
        data: {
          conversation: {
            uuid: conversation.uuid,
            session_id: conversation.sessionId,
            last_message: conversation.lastMessage,
            created_at: conversation.createdAt,
            updated_at: conversation.updatedAt,
          },
          messages: conversation.messages.map((msg: any) => ({
            uuid: msg.uuid,
            sender_type: msg.senderType,
            message: msg.message,
            metadata: msg.metadata,
            created_at: msg.createdAt,
          })),
        },
      })
    } catch (error) {
      console.error('Error fetching conversation:', error)
      
      return response.status(404).json({
        success: false,
        message: 'Conversation tidak ditemukan',
      })
    }
  }

  /**
   * DELETE /api/conversations/:uuid
   * Menghapus conversation dan semua messages terkait
   */
  public async destroy({ params, response }: HttpContextContract) {
    try {
      // Cari conversation berdasarkan UUID
      const conversation = await Conversation.query()
        .where('uuid', params.uuid)
        .firstOrFail()

      // Hapus conversation (messages akan ikut terhapus karena CASCADE)
      await conversation.delete()

      return response.status(200).json({
        success: true,
        message: 'Conversation berhasil dihapus',
      })
    } catch (error) {
      console.error('Error deleting conversation:', error)
      
      return response.status(404).json({
        success: false,
        message: 'Conversation tidak ditemukan',
      })
    }
  }
}
