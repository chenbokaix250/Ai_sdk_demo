# Data Analysis Assistant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js + Python FastAPI application where users upload CSV/Excel files, ask natural language questions, and receive data analysis results from MiniMax M2.7 model.

**Architecture:** Next.js frontend handles file upload and parsing, communicates with Python FastAPI backend via REST API. Backend calls MiniMax SDK for AI-powered data analysis. No user authentication.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, FastAPI, MiniMax Python SDK

---

## File Structure

```
├── package.json                      # Frontend dependencies
├── next.config.ts                    # Next.js configuration
├── tailwind.config.ts                # Tailwind CSS configuration
├── tsconfig.json                     # TypeScript configuration
├── app/
│   ├── layout.tsx                    # Root layout with fonts
│   ├── page.tsx                      # Main page (file upload + chat)
│   ├── globals.css                    # Global styles
│   └── api/
│       └── analyze/
│           └── route.ts             # Frontend API proxy route
├── components/
│   ├── file-upload.tsx               # Drag-and-drop file upload
│   ├── data-preview.tsx              # Data table preview
│   └── chat-interface.tsx            # Chat messages + input
├── backend/
│   ├── main.py                       # FastAPI app
│   └── requirements.txt              # Python dependencies
└── docs/superpowers/plans/           # This plan
```

---

## Task 1: Initialize Next.js Project

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `tailwind.config.ts`
- Create: `postcss.config.mjs`
- Create: `app/globals.css`
- Create: `app/layout.tsx`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "data-analysis-assistant",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "papaparse": "^5.4.1",
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/papaparse": "^5.3.0",
    "typescript": "^5.4.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "backend"]
}
```

- [ ] **Step 3: Create next.config.ts**

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
}

export default nextConfig
```

- [ ] **Step 4: Create tailwind.config.ts**

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
export default config
```

- [ ] **Step 5: Create postcss.config.mjs**

```javascript
/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}

export default config
```

- [ ] **Step 6: Create app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --foreground-rgb: 0, 0, 0;
  --background-start-rgb: 214, 219, 220;
  --background-end-rgb: 255, 255, 255;
}

body {
  color: rgb(var(--foreground-rgb));
  background: linear-gradient(
      to bottom,
      transparent,
      rgb(var(--background-end-rgb))
    )
    rgb(var(--background-start-rgb));
}
```

- [ ] **Step 7: Create app/layout.tsx**

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Data Analysis Assistant',
  description: 'Upload files and ask questions about your data',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
```

- [ ] **Step 8: Install dependencies**

Run: `npm install`
Expected: Dependencies installed successfully

- [ ] **Step 9: Commit**

```bash
git add package.json tsconfig.json next.config.ts tailwind.config.ts postcss.config.mjs app/globals.css app/layout.tsx
git commit -m "feat: initialize Next.js project with TypeScript and Tailwind"
```

---

## Task 2: Create File Upload Component

**Files:**
- Create: `components/file-upload.tsx`

- [ ] **Step 1: Create components/file-upload.tsx**

```typescript
'use client'

import { useCallback, useState } from 'react'
import { X } from 'lucide-react'

interface FileUploadProps {
  onFileUpload: (data: any[], fileName: string) => void
}

export default function FileUpload({ onFileUpload }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleFile = useCallback(async (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase()
    setFileName(file.name)

    if (extension === 'csv') {
      const Papa = (await import('papaparse')).default
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        complete: (results) => {
          onFileUpload(results.data, file.name)
        },
        error: (error) => {
          console.error('CSV parsing error:', error)
          alert('Failed to parse CSV file')
        }
      })
    } else if (extension === 'xlsx' || extension === 'xls') {
      const XLSX = await import('xlsx')
      const workbook = XLSX.readFile(file.name)
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
      const data = XLSX.utils.sheet_to_json(firstSheet)
      onFileUpload(data, file.name)
    } else {
      alert('Unsupported file format. Please use CSV or Excel.')
    }
  }, [onFileUpload])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  return (
    <div className="w-full">
      {!fileName ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
          }`}
        >
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleChange}
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className="cursor-pointer flex flex-col items-center gap-2"
          >
            <div className="text-4xl text-gray-400">📁</div>
            <div className="text-gray-600">
              Drag and drop your file here, or <span className="text-blue-500 underline">browse</span>
            </div>
            <div className="text-sm text-gray-400">Supports CSV and Excel files</div>
          </label>
        </div>
      ) : (
        <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">✅</span>
            <span className="text-green-700 font-medium">{fileName}</span>
          </div>
          <button
            onClick={() => setFileName(null)}
            className="p-1 hover:bg-green-100 rounded"
          >
            <X className="w-5 h-5 text-green-600" />
          </button>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Install lucide-react for icons**

Run: `npm install lucide-react`
Expected: Package installed

- [ ] **Step 3: Commit**

```bash
git add components/file-upload.tsx package.json
git commit -m "feat: add file upload component with drag-and-drop support"
```

---

## Task 3: Create Data Preview Component

**Files:**
- Create: `components/data-preview.tsx`

- [ ] **Step 1: Create components/data-preview.tsx**

```typescript
'use client'

interface DataPreviewProps {
  data: any[]
}

export default function DataPreview({ data }: DataPreviewProps) {
  if (!data || data.length === 0) return null

  const columns = Object.keys(data[0])
  const previewData = data.slice(0, 10)

  return (
    <div className="w-full overflow-x-auto border rounded-lg">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col}
                className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {previewData.map((row, idx) => (
            <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              {columns.map((col) => (
                <td key={col} className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                  {String(row[col] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length > 10 && (
        <div className="px-4 py-2 text-sm text-gray-500 bg-gray-50">
          Showing 10 of {data.length} rows
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/data-preview.tsx
git commit -m "feat: add data preview component"
```

---

## Task 4: Create Chat Interface Component

**Files:**
- Create: `components/chat-interface.tsx`

- [ ] **Step 1: Create components/chat-interface.tsx**

```typescript
'use client'

import { useState, useRef, useEffect } from 'react'
import { Send } from 'lucide-react'

export interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface ChatInterfaceProps {
  messages: Message[]
  onSend: (question: string) => void
  disabled?: boolean
}

export default function ChatInterface({ messages, onSend, disabled }: ChatInterfaceProps) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !disabled) {
      onSend(input.trim())
      setInput('')
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 py-8">
            Ask a question about your data
          </div>
        )}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                msg.role === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              <div className="prose prose-sm max-w-none whitespace-pre-wrap">
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={disabled}
            placeholder={disabled ? 'Waiting for response...' : 'Ask a question about your data...'}
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={disabled || !input.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  )
}
```

- [ ] **Step 2: Install markdown parser for results**

Run: `npm install react-markdown remark-gfm`
Expected: Packages installed

- [ ] **Step 3: Commit**

```bash
git add components/chat-interface.tsx package.json
git commit -m "feat: add chat interface component"
```

---

## Task 5: Create Main Page

**Files:**
- Create: `app/page.tsx`
- Modify: `components/chat-interface.tsx` (update to render markdown)

- [ ] **Step 1: Update chat-interface to render markdown**

Replace the import section and adjust the message rendering to use markdown.

- [ ] **Step 2: Create app/page.tsx**

```typescript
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
```

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: create main page with file upload and chat interface"
```

---

## Task 6: Create Frontend API Route

**Files:**
- Create: `app/api/analyze/route.ts`

- [ ] **Step 1: Create app/api/analyze/route.ts**

```typescript
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data, question } = body

    if (!data || !question) {
      return NextResponse.json(
        { error: 'Missing data or question' },
        { status: 400 }
      )
    }

    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000'

    const response = await fetch(`${backendUrl}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data, question }),
    })

    if (!response.ok) {
      throw new Error('Backend request failed')
    }

    const result = await response.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error('API route error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze data' },
      { status: 500 }
    )
  }
}
```

- [ ] **Step 2: Add BACKEND_URL to .env.example**

```bash
echo -e "MINIMAX_API_KEY=your_api_key\nBACKEND_URL=http://localhost:8000" > .env.example
```

- [ ] **Step 3: Commit**

```bash
git add app/api/analyze/route.ts .env.example
git commit -m "feat: add frontend API proxy route"
```

---

## Task 7: Create Python Backend

**Files:**
- Create: `backend/requirements.txt`
- Create: `backend/main.py`

- [ ] **Step 1: Create backend/requirements.txt**

```
fastapi==0.109.0
uvicorn==0.27.0
python-multipart==0.0.6
minimax-python==0.1.0
```

- [ ] **Step 2: Create backend/main.py**

```python
import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    data: list
    question: str

def build_prompt(data: list, question: str) -> str:
    """Build a prompt for MiniMax with the data and question."""
    data_str = json.dumps(data[:100], ensure_ascii=False, indent=2)
    return f"""你是一个数据分析助手。用户上传了一份数据，请根据数据回答用户的问题。

数据（前100行）：
{data_str}

用户问题：{question}

请根据数据给出准确的分析结果。用中文回答。"""

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.post("/analyze")
async def analyze(request: AnalyzeRequest):
    try:
        api_key = os.getenv("MINIMAX_API_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="MINIMAX_API_KEY not configured")

        from minimax import MiniMax
        client = MiniMax(api_key=api_key)

        prompt = build_prompt(request.data, request.question)

        response = client.chat.completions.create(
            model="MiniMax-Text-01",
            messages=[
                {"role": "user", "content": prompt}
            ],
            max_tokens=2048,
        )

        result = response.choices[0].message.content
        return {"result": result}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

- [ ] **Step 3: Create .env for backend**

```bash
echo -e "MINIMAX_API_KEY=your_api_key_here" > backend/.env
```

- [ ] **Step 4: Commit**

```bash
git add backend/requirements.txt backend/main.py backend/.env
git commit -m "feat: add Python FastAPI backend with MiniMax integration"
```

---

## Task 8: Update Root Files

**Files:**
- Create: `.env.example`

- [ ] **Step 1: Update .env.example with complete configuration**

```
# Frontend
BACKEND_URL=http://localhost:8000

# Backend (in backend/.env)
MINIMAX_API_KEY=your_api_key_here
```

- [ ] **Step 2: Commit**

```bash
git add .env.example
git commit -m "chore: update env example configuration"
```

---

## Verification

After implementing all tasks, test the application:

1. **Start backend:**
   ```bash
   cd backend && pip install -r requirements.txt && python main.py
   ```

2. **Start frontend:**
   ```bash
   npm run dev
   ```

3. **Test flow:**
   - Open http://localhost:3000
   - Upload a CSV file
   - Ask a question like "这份数据有多少行？"
   - Verify response appears

---

## Spec Coverage Check

| Spec Section | Tasks |
|--------------|-------|
| 文件上传 | Task 2 |
| 数据预览 | Task 3 |
| 聊天界面 | Task 4, 5 |
| API 集成 | Task 6, 7 |
| MiniMax 调用 | Task 7 |
| 环境配置 | Task 6, 8 |

All spec requirements are covered.