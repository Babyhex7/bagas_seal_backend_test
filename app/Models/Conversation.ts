import { DateTime } from 'luxon'
import { BaseModel, column, hasMany, HasMany } from '@ioc:Adonis/Lucid/Orm'
import Message from './Message'
import { v4 as uuidv4 } from 'uuid'

/**
 * Model Conversation
 * Merepresentasikan satu sesi percakapan dengan chatbot
 */
export default class Conversation extends BaseModel {
  @column({ isPrimary: true })
  public id: number

  @column()
  public uuid: string

  @column()
  public sessionId: string

  @column()
  public lastMessage: string | null

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  // Relasi: satu conversation punya banyak messages
  @hasMany(() => Message)
  public messages: HasMany<typeof Message>

  // Hook: generate UUID sebelum insert
  public static async boot() {
    super.boot()

    this.before('create', async (conversation) => {
      if (!conversation.uuid) {
        conversation.uuid = uuidv4()
      }
    })
  }
}
