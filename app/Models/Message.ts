import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, BelongsTo } from '@ioc:Adonis/Lucid/Orm'
import Conversation from './Conversation'
import { v4 as uuidv4 } from 'uuid'

/**
 * Model Message
 * Merepresentasikan satu pesan dalam conversation (dari user atau bot)
 */
export default class Message extends BaseModel {
  @column({ isPrimary: true })
  public id: number

  @column()
  public uuid: string

  @column()
  public conversationId: number

  @column()
  public senderType: 'user' | 'bot'

  @column()
  public message: string

  @column({
    prepare: (value: any) => JSON.stringify(value),
    consume: (value: string) => JSON.parse(value),
  })
  public metadata: Record<string, any> | null

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  // Relasi: message milik satu conversation
  @belongsTo(() => Conversation)
  public conversation: BelongsTo<typeof Conversation>

  // Hook: generate UUID sebelum insert
  public static async boot() {
    super.boot()

    this.before('create', async (message) => {
      if (!message.uuid) {
        message.uuid = uuidv4()
      }
    })
  }
}
