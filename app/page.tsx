'use client'

import { useState } from 'react'
import { Sparkles, Database, MessageSquare, ChevronRight } from 'lucide-react'
import FileUpload from '@/components/file-upload'
import DataPreview from '@/components/data-preview'
import ChatInterface, { Message } from '@/components/chat-interface'

export default function Home() {
  const [data, setData] = useState<any[] | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleFileUpload = (uploadedData: any[], name: string) => {
    setData(uploadedData)
    setFileName(name)
  }

  const handleSendQuestion = async (question: string) => {
    if (!data) {
      alert('Please upload a file first')
      return
    }

    setMessages((prev) => [...prev, { role: 'user', content: question }])
    setIsLoading(true)

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, question }),
      })

      if (!response.ok) {
        throw new Error('Failed to analyze data')
      }

      const result = await response.json()
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: result.result, question }
      ])
    } catch (error) {
      console.error('Analysis error:', error)
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I encountered an error analyzing your data.', question }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleFeedback = async (question: string, response: string, rating: number) => {
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, response, rating }),
      })
    } catch (error) {
      console.error('Feedback error:', error)
    }
  }

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Subtle noise texture overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 24px' }}>
        {/* Header */}
        <header style={{ textAlign: 'center', marginBottom: '48px' }} className="animate-fade-in-up">
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            borderRadius: '9999px',
            background: 'var(--accent-light)',
            color: 'var(--accent)',
            fontSize: '14px',
            fontWeight: 500,
            marginBottom: '24px'
          }}>
            <Sparkles style={{ width: 16, height: 16 }} />
            <span>AI-Powered Data Analysis</span>
          </div>
          <h1
            style={{
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginBottom: '12px',
              letterSpacing: '-0.02em'
            }}
          >
            Data Analysis Assistant
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', maxWidth: '400px', margin: '0 auto' }}>
            Upload your CSV or Excel files and ask questions in natural language
          </p>
        </header>

        {/* Main content */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
          {/* Left column - Upload & Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="animate-fade-in-up">
            {/* Upload Section */}
            <section className="section-card" style={{ animationDelay: '100ms' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div className="icon-box">
                  <Database style={{ width: 20, height: 20 }} />
                </div>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Upload Data</h2>
                  <p style={{ fontSize: '14px', color: 'var(--text-tertiary)', margin: 0 }}>CSV or Excel files</p>
                </div>
              </div>
              <FileUpload onFileUpload={handleFileUpload} />
            </section>

            {/* Preview Section */}
            {data && (
              <section className="section-card animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                  <div className="icon-box">
                    <Database style={{ width: 20, height: 20 }} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Data Preview</h2>
                    <p style={{ fontSize: '14px', color: 'var(--text-tertiary)', margin: 0 }}>
                      {fileName} · {data.length.toLocaleString()} rows
                    </p>
                  </div>
                </div>
                <DataPreview data={data} />
              </section>
            )}
          </div>

          {/* Right column - Chat */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} className="animate-fade-in-up">
            <section className="section-card" style={{ height: '600px', display: 'flex', flexDirection: 'column', animationDelay: '200ms' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div className="icon-box">
                  <MessageSquare style={{ width: 20, height: 20 }} />
                </div>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Ask Questions</h2>
                  <p style={{ fontSize: '14px', color: 'var(--text-tertiary)', margin: 0 }}>Natural language analysis</p>
                </div>
              </div>
              <div style={{ flex: 1, minHeight: 0 }}>
                <ChatInterface
                  messages={messages}
                  onSend={handleSendQuestion}
                  onFeedback={handleFeedback}
                  disabled={isLoading || !data}
                />
              </div>
            </section>
          </div>
        </div>

        {/* Footer hint */}
        <footer style={{ marginTop: '40px', textAlign: 'center' }} className="animate-fade-in">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-tertiary)' }}>
            <span>Powered by</span>
            <span style={{ fontWeight: 500, color: 'var(--accent)' }}>MiniMax M2.7</span>
            <span>model</span>
          </div>
        </footer>
      </div>
    </main>
  )
}