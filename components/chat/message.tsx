'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Message } from '@/types'

interface MessageProps {
  message: Message
}

export function ChatMessage({ message }: MessageProps) {
  const [copied, setCopied] = useState(false)

  const copyContent = async () => {
    await navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isUser = message.role === 'user'

  return (
    <div className={cn('flex gap-3 p-4', isUser ? 'bg-accent/50' : 'bg-background')}>
      <div className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
        isUser ? 'bg-primary text-primary-foreground' : 'bg-secondary'
      )}>
        {isUser ? 'U' : 'AI'}
      </div>

      <div className="flex-1 space-y-2 overflow-hidden">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <div className="whitespace-pre-wrap">{message.content}</div>
        </div>
      </div>

      <Button variant="ghost" size="icon" onClick={copyContent} className="h-8 w-8">
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      </Button>
    </div>
  )
}