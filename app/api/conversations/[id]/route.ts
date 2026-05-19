import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import type { Conversation } from '@/types'

const DATA_DIR = path.join(process.cwd(), 'data')
const CONVERSATIONS_FILE = path.join(DATA_DIR, 'conversations.json')

async function getConversations(): Promise<Conversation[]> {
  try {
    const data = await fs.readFile(CONVERSATIONS_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function saveConversations(conversations: Conversation[]) {
  await fs.writeFile(CONVERSATIONS_FILE, JSON.stringify(conversations, null, 2))
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const conversations = await getConversations()
    const conversation = conversations.find(c => c.id === id)

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }

    return NextResponse.json(conversation)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load conversation' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    let conversations = await getConversations()
    const index = conversations.findIndex(c => c.id === id)

    if (index === -1) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }

    conversations = conversations.filter(c => c.id !== id)
    await saveConversations(conversations)

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete conversation' }, { status: 500 })
  }
}