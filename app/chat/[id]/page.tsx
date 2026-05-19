'use client'

import { useEffect, useState, use, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { MessageList } from '@/components/chat/message-list'
import { ChatInput } from '@/components/chat/chat-input'
import type { Conversation, Message, Attachment } from '@/types'

interface ChatPageProps {
  params: Promise<{ id: string }>
}

export default function ChatPage({ params }: ChatPageProps) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const loadConversation = useCallback(async () => {
    if (resolvedParams.id === 'new') {
      setLoading(false)
      return
    }

    try {
      const res = await fetch(`/api/conversations/${resolvedParams.id}`)
      if (!res.ok) throw new Error('Failed to load')
      const data = await res.json()
      setConversation(data)
    } catch (error) {
      console.error('Load error:', error)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }, [resolvedParams.id, router])

  useEffect(() => {
    loadConversation()
  }, [loadConversation])

  const handleSend = async (message: string, attachments?: Attachment[]) => {
    setSending(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          conversationId: resolvedParams.id === 'new' ? undefined : resolvedParams.id,
          attachments
        })
      })

      if (!res.ok) throw new Error('Failed to send')

      const data = await res.json()

      if (resolvedParams.id === 'new') {
        router.push(`/chat/${data.conversationId}`)
      } else {
        setConversation(prev => prev ? {
          ...prev,
          messages: [...prev.messages, data.message]
        } : null)
      }
    } catch (error) {
      console.error('Send error:', error)
      alert('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
        <ChatInput onSend={() => {}} disabled />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <MessageList messages={conversation?.messages || []} />
      <ChatInput onSend={handleSend} disabled={sending} />
    </div>
  )
}