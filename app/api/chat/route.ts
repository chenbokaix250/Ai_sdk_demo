import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { chatWithMiniMax } from '@/lib/minimax'
import type { ChatRequest, Message, Conversation } from '@/types'
import { promises as fs } from 'fs'
import path from 'path'

const DATA_DIR = path.join(process.cwd(), 'data')
const CONVERSATIONS_FILE = path.join(DATA_DIR, 'conversations.json')

async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR)
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true })
  }
}

async function getConversations(): Promise<Conversation[]> {
  try {
    const data = await fs.readFile(CONVERSATIONS_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function saveConversations(conversations: Conversation[]) {
  await ensureDataDir()
  await fs.writeFile(CONVERSATIONS_FILE, JSON.stringify(conversations, null, 2))
}

async function getConversation(id: string): Promise<Conversation | null> {
  const conversations = await getConversations()
  return conversations.find(c => c.id === id) || null
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json()
    const { message, conversationId, attachments } = body

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    const apiKey = process.env.MINIMAX_API_KEY || request.headers.get('x-api-key')
    if (!apiKey) {
      return NextResponse.json({ error: 'MINIMAX_API_KEY not configured' }, { status: 500 })
    }

    await ensureDataDir()
    let conversation: Conversation

    if (conversationId) {
      const existing = await getConversation(conversationId)
      if (!existing) {
        return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
      }
      conversation = existing
    } else {
      conversation = {
        id: uuidv4(),
        title: message.slice(0, 50),
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    }

    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content: message,
      attachments,
      createdAt: new Date().toISOString()
    }

    conversation.messages.push(userMessage)

    const chatHistory = conversation.messages.map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content
    }))

    const assistantContent = await chatWithMiniMax(chatHistory, apiKey)

    const assistantMessage: Message = {
      id: uuidv4(),
      role: 'assistant',
      content: assistantContent,
      createdAt: new Date().toISOString()
    }

    conversation.messages.push(assistantMessage)
    conversation.updatedAt = new Date().toISOString()

    const conversations = await getConversations()
    const existingIndex = conversations.findIndex(c => c.id === conversation.id)
    if (existingIndex >= 0) {
      conversations[existingIndex] = conversation
    } else {
      conversations.unshift(conversation)
    }
    await saveConversations(conversations)

    return NextResponse.json({
      message: assistantMessage,
      conversationId: conversation.id
    })
  } catch (error) {
    console.error('Chat error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}