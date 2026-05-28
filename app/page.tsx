'use client'

import { useState } from 'react'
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
        { role: 'assistant', content: result.result }
      ])
    } catch (error) {
      console.error('Analysis error:', error)
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I encountered an error analyzing your data.' }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-center">Data Analysis Assistant</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">1. Upload Your Data</h2>
            <FileUpload onFileUpload={handleFileUpload} />

            {data && (
              <>
                <h2 className="text-xl font-semibold pt-4">2. Data Preview</h2>
                <DataPreview data={data} />
              </>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">3. Ask Questions</h2>
            <div className="border rounded-lg h-[500px] bg-white">
              <ChatInterface
                messages={messages}
                onSend={handleSendQuestion}
                disabled={isLoading || !data}
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}