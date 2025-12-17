import { schema, rules, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

/**
 * Validator untuk request POST /questions
 * Validasi input pertanyaan dari user
 */
export default class CreateQuestionValidator {
  constructor(protected ctx: HttpContextContract) {}

  // Schema validasi
  public schema = schema.create({
    question: schema.string({ trim: true }, [
      rules.required(),
      rules.maxLength(1000), // Sesuai batasan API Majadigi
    ]),
    additional_context: schema.string.optional({ trim: true }, [
      rules.maxLength(2000), // Sesuai batasan API Majadigi
    ]),
    session_id: schema.string.optional({ trim: true }, [
      rules.maxLength(100), // Sesuai batasan API Majadigi
    ]),
  })

  // Pesan error kustom dalam Bahasa Indonesia
  public messages: CustomMessages = {
    'question.required': 'Pertanyaan harus diisi',
    'question.maxLength': 'Pertanyaan maksimal 1000 karakter',
    'additional_context.maxLength': 'Konteks tambahan maksimal 2000 karakter',
    'session_id.maxLength': 'Session ID maksimal 100 karakter',
  }
}
