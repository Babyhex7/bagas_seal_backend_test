import BaseSchema from '@ioc:Adonis/Lucid/Schema'

/**
 * Migration untuk membuat tabel conversations
 * Menyimpan data percakapan/sesi chat
 */
export default class extends BaseSchema {
  protected tableName = 'conversations'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      // Primary key
      table.increments('id').primary()
      
      // UUID untuk identifier eksternal
      table.uuid('uuid').notNullable().unique()
      
      // Session ID dari API eksternal atau generated
      table.string('session_id', 100).notNullable().index()
      
      // Menyimpan pesan terakhir untuk preview
      table.text('last_message').nullable()
      
      // Timestamps
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
      
      // Index untuk performa query
      table.index(['created_at'])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
