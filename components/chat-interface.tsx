'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, ArrowRight, Copy, Check, Download, ThumbsUp, ThumbsDown } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export interface Message {
  role: 'user' | 'assistant'
  content: string
  question?: string
}

interface ChatInterfaceProps {
  messages: Message[]
  onSend: (question: string) => void
  onFeedback?: (question: string, response: string, rating: number) => void
  disabled?: boolean
}

export default function ChatInterface({ messages, onSend, onFeedback, disabled }: ChatInterfaceProps) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus()
    }
  }, [disabled])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !disabled) {
      onSend(input.trim())
      setInput('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'var(--bg-elevated)',
      borderRadius: 'var(--radius-xl)',
      border: '1px solid var(--border)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-md)',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-secondary)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 1L10.5 5.5L15.5 6L11.75 9.5L12.75 14.5L8 12L3.25 14.5L4.25 9.5L0.5 6L5.5 5.5L8 1Z" fill="white"/>
            </svg>
          </div>
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
              Analysis Assistant
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', margin: 0 }}>Powered by MiniMax M2.7</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
      }}>
        {messages.length === 0 && (
          <div style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            animation: 'fadeIn 0.3s ease-out forwards',
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--bg-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z"/>
                <path d="M8 10h8M8 14h4"/>
              </svg>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontWeight: 500, marginBottom: '4px' }}>Ask about your data</p>
            <p style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>Upload a file and ask questions in natural language</p>
          </div>
        )}
        {messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} index={idx} onFeedback={onFeedback} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} style={{
        padding: '16px',
        borderTop: '1px solid var(--border)',
        background: 'var(--bg-elevated)',
      }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={disabled ? 'Analyzing your data...' : 'Ask a question about your data...'}
            style={{
              flex: 1,
              padding: '12px 48px 12px 16px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              fontSize: '14px',
              color: 'var(--text-primary)',
              outline: 'none',
              transition: 'all 0.2s ease-out',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent)'
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(212, 165, 116, 0.15)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--border)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          />
          <button
            type="submit"
            disabled={disabled || !input.trim()}
            style={{
              position: 'absolute',
              right: '4px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--accent)',
              color: 'white',
              borderRadius: '8px',
              border: 'none',
              cursor: disabled || !input.trim() ? 'not-allowed' : 'pointer',
              opacity: disabled || !input.trim() ? 0.5 : 1,
              transition: 'all 0.2s ease-out',
            }}
            onMouseOver={(e) => {
              if (!disabled && input.trim()) {
                e.currentTarget.style.background = 'var(--accent-hover)'
                e.currentTarget.style.transform = 'scale(1.05)'
              }
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'var(--accent)'
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            {input.trim() && !disabled ? (
              <ArrowRight style={{ width: 16, height: 16 }} />
            ) : (
              <Send style={{ width: 16, height: 16 }} />
            )}
          </button>
        </div>
        {!disabled && (
          <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', textAlign: 'center', marginTop: '8px' }}>
            Press Enter to send, Shift+Enter for new line
          </p>
        )}
      </form>
    </div>
  )
}

function MessageBubble({ message, index, onFeedback }: { message: Message; index: number; onFeedback?: (question: string, response: string, rating: number) => void }) {
  const [copied, setCopied] = useState(false)
  const [feedbackGiven, setFeedbackGiven] = useState<'up' | 'down' | null>(null)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([message.content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analysis-${Date.now()}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const isAssistant = message.role === 'assistant'

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
        animation: `fadeInUp 0.4s ease-out forwards`,
        animationDelay: `${index * 50}ms`,
        opacity: 0,
      }}
    >
      <div
        style={{
          maxWidth: '85%',
          borderRadius: message.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
          padding: '12px 16px',
          background: message.role === 'user' ? 'var(--user-bubble)' : 'var(--assistant-bubble)',
          color: message.role === 'user' ? 'var(--user-bubble-text)' : 'var(--assistant-bubble-text)',
          border: message.role === 'user' ? 'none' : '1px solid var(--border)',
          boxShadow: message.role === 'user' ? 'var(--shadow-sm)' : 'none',
          position: 'relative',
        }}
      >
        <div className="markdown-content">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
        </div>
        {isAssistant && (
          <div style={{
            display: 'flex',
            gap: '4px',
            marginTop: '8px',
            paddingTop: '8px',
            borderTop: '1px solid var(--border)',
          }}>
            <button
              onClick={handleCopy}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                fontSize: '11px',
                color: 'var(--text-tertiary)',
                background: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.2s ease-out',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.color = 'var(--text-primary)'
                e.currentTarget.style.borderColor = 'var(--accent)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.color = 'var(--text-tertiary)'
                e.currentTarget.style.borderColor = 'var(--border)'
              }}
            >
              {copied ? <Check style={{ width: 12, height: 12 }} /> : <Copy style={{ width: 12, height: 12 }} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              onClick={handleDownload}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                fontSize: '11px',
                color: 'var(--text-tertiary)',
                background: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.2s ease-out',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.color = 'var(--text-primary)'
                e.currentTarget.style.borderColor = 'var(--accent)'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.color = 'var(--text-tertiary)'
                e.currentTarget.style.borderColor = 'var(--border)'
              }}
            >
              <Download style={{ width: 12, height: 12 }} />
              Download
            </button>
            {onFeedback && (
              <>
                <button
                  onClick={() => {
                    if (feedbackGiven) return
                    onFeedback(message.question || '', message.content, 1)
                    setFeedbackGiven('up')
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    fontSize: '11px',
                    color: feedbackGiven === 'up' ? '#22c55e' : 'var(--text-tertiary)',
                    background: feedbackGiven === 'up' ? 'rgba(34, 197, 94, 0.1)' : 'transparent',
                    border: '1px solid',
                    borderColor: feedbackGiven === 'up' ? '#22c55e' : 'var(--border)',
                    borderRadius: '6px',
                    cursor: feedbackGiven ? 'default' : 'pointer',
                    transition: 'all 0.2s ease-out',
                    transform: feedbackGiven === 'up' ? 'scale(1.05)' : 'scale(1)',
                  }}
                  onMouseOver={(e) => {
                    if (feedbackGiven) return
                    e.currentTarget.style.color = '#22c55e'
                    e.currentTarget.style.borderColor = '#22c55e'
                    e.currentTarget.style.background = 'rgba(34, 197, 94, 0.1)'
                  }}
                  onMouseOut={(e) => {
                    if (feedbackGiven) return
                    e.currentTarget.style.color = 'var(--text-tertiary)'
                    e.currentTarget.style.borderColor = 'var(--border)'
                    e.currentTarget.style.background = 'transparent'
                  }}
                >
                  <ThumbsUp style={{ width: 12, height: 12 }} />
                </button>
                <button
                  onClick={() => {
                    if (feedbackGiven) return
                    onFeedback(message.question || '', message.content, 0)
                    setFeedbackGiven('down')
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    fontSize: '11px',
                    color: feedbackGiven === 'down' ? '#ef4444' : 'var(--text-tertiary)',
                    background: feedbackGiven === 'down' ? 'rgba(239, 68, 68, 0.1)' : 'transparent',
                    border: '1px solid',
                    borderColor: feedbackGiven === 'down' ? '#ef4444' : 'var(--border)',
                    borderRadius: '6px',
                    cursor: feedbackGiven ? 'default' : 'pointer',
                    transition: 'all 0.2s ease-out',
                    transform: feedbackGiven === 'down' ? 'scale(1.05)' : 'scale(1)',
                  }}
                  onMouseOver={(e) => {
                    if (feedbackGiven) return
                    e.currentTarget.style.color = '#ef4444'
                    e.currentTarget.style.borderColor = '#ef4444'
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'
                  }}
                  onMouseOut={(e) => {
                    if (feedbackGiven) return
                    e.currentTarget.style.color = 'var(--text-tertiary)'
                    e.currentTarget.style.borderColor = 'var(--border)'
                    e.currentTarget.style.background = 'transparent'
                  }}
                >
                  <ThumbsDown style={{ width: 12, height: 12 }} />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}