import BaseSchema from '@ioc:Adonis/Lucid/Schema'

/**
 * Migration untuk membuat tabel messages
 * Menyimpan semua pesan dari user dan bot
 */
export default class extends BaseSchema {
  protected tableName = 'messages'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      // Primary key
      table.increments('id').primary()
      
      // UUID untuk identifier eksternal
      table.uuid('uuid').notNullable().unique()
      
      // Foreign key ke conversations
      table
        .integer('conversation_id')
        .unsigned()
        .references('id')
        .inTable('conversations')
        .onDelete('CASCADE')
        .notNullable()
        .index()
      
      // Tipe pengirim: 'user' atau 'bot'
      table.enum('sender_type', ['user', 'bot']).notNullable()
      
      // Isi pesan
      table.text('message').notNullable()
      
      // Metadata JSON untuk menyimpan data tambahan dari API (suggest_links, properties, dll)
      table.jsonb('metadata').nullable()
      
      // Timestamps
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      
      // Index untuk performa query
      table.index(['conversation_id', 'created_at'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
