import { schema, rules, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

/**
 * Validator untuk query params GET /conversations
 * Validasi filter dan pagination
 */
export default class GetConversationsValidator {
  constructor(protected ctx: HttpContextContract) {}

  // Schema validasi untuk query params
  public schema = schema.create({
    page: schema.number.optional([rules.range(1, 10000)]),
    limit: schema.number.optional([rules.range(1, 100)]),
    search: schema.string.optional({ trim: true }),
    session_id: schema.string.optional({ trim: true }),
    date_from: schema.date.optional({ format: 'yyyy-MM-dd' }),
    date_to: schema.date.optional({ format: 'yyyy-MM-dd' }),
  })

  // Pesan error kustom dalam Bahasa Indonesia
  public messages: CustomMessages = {
    'page.range': 'Halaman harus antara 1 - 10000',
    'limit.range': 'Limit harus antara 1 - 100',
    'date_from.date.format': 'Format tanggal awal tidak valid (YYYY-MM-DD)',
    'date_to.date.format': 'Format tanggal akhir tidak valid (YYYY-MM-DD)',
  }
}
