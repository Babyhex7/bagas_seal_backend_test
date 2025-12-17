/*
|--------------------------------------------------------------------------
| Routes
|--------------------------------------------------------------------------
| File ini berisi semua endpoint API
*/

import Route from '@ioc:Adonis/Core/Route'

// Health check endpoint (tanpa auth)
Route.get('/', async () => {
  return {
    message: 'Chatbot API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  }
})

// Group API routes dengan prefix /api
Route.group(() => {
  // POST /api/questions - Kirim pertanyaan ke chatbot (tanpa auth untuk testing)
  Route.post('/questions', 'ConversationsController.createQuestion')

  // Group routes yang memerlukan authentication
  Route.group(() => {
    // GET /api/conversations - Ambil semua conversations dengan filter
    Route.get('/conversations', 'ConversationsController.index')

    // GET /api/conversations/:uuid - Ambil detail conversation
    Route.get('/conversations/:uuid', 'ConversationsController.show')

    // DELETE /api/conversations/:uuid - Hapus conversation
    Route.delete('/conversations/:uuid', 'ConversationsController.destroy')

    // DELETE /api/messages/:uuid - Hapus message
    Route.delete('/messages/:uuid', 'MessagesController.destroy')
  }).middleware('auth') // Aplikasikan middleware auth ke group ini
}).prefix('/api')
