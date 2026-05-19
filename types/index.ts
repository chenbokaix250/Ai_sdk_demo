export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: string
  updatedAt: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  attachments?: Attachment[]
  createdAt: string
}

export interface Attachment {
  type: 'pdf'
  name: string
  content: string
}

export interface ChatRequest {
  message: string
  conversationId?: string
  attachments?: Attachment[]
}

export interface ChatResponse {
  message: Message
  conversationId: string
}

export interface ApiError {
  error: string
  details?: string
}