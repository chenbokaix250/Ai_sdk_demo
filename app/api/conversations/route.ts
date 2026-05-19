import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { promises as fs } from 'fs'
import path from 'path'
import type { Conversation } from '@/types'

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

export async function GET() {
  try {
    const conversations = await getConversations()
    return NextResponse.json(conversations)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load conversations' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDataDir()
    const conversations = await getConversations()

    const newConversation: Conversation = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    conversations.unshift(newConversation)
    await saveConversations(conversations)

    return NextResponse.json(newConversation, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create conversation' }, { status: 500 })
  }
}