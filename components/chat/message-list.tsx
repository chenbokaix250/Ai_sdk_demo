'use client'

import { useRef, useEffect } from 'react'
import { ChatMessage } from './message'
import type { Message } from '@/types'

interface MessageListProps {
  messages: Message[]
}

export function MessageList({ messages }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <p className="text-lg">Start a conversation</p>
        <p className="text-sm">Ask me anything about your codebase</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {messages.map(message => (
        <ChatMessage key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </div>
  )
}