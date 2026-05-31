'use client'

import { useCallback, useState } from 'react'
import { FileSpreadsheet, X, Upload } from 'lucide-react'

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

  if (!fileName) {
    return (
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        style={{
          position: 'relative',
          overflow: 'hidden',
          border: '2px dashed',
          borderColor: isDragging ? 'var(--accent)' : 'var(--border)',
          borderRadius: 'var(--radius-xl)',
          padding: '48px 24px',
          transition: 'all 0.3s ease-out',
          background: isDragging ? 'rgba(212, 165, 116, 0.08)' : 'var(--bg-elevated)',
          transform: isDragging ? 'scale(1.02)' : 'scale(1)',
          boxShadow: isDragging ? 'var(--shadow-md)' : 'var(--shadow-sm)',
        }}
      >
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleChange}
          style={{ display: 'none' }}
          id="file-upload"
        />
        <label
          htmlFor="file-upload"
          style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}
        >
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease-out',
            background: isDragging ? 'var(--accent)' : 'var(--bg-secondary)',
            transform: isDragging ? 'scale(1.1)' : 'scale(1)',
          }}>
            <Upload style={{
              width: '28px',
              height: '28px',
              color: isDragging ? 'white' : 'var(--text-tertiary)',
              transition: 'color 0.3s ease-out',
            }} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '16px', marginBottom: '4px' }}>
              Drop your file here
            </p>
            <p style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>
              or <span style={{ color: 'var(--accent)', fontWeight: 500 }}>browse</span> to choose
            </p>
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            color: 'var(--text-tertiary)',
            background: 'var(--bg-secondary)',
            padding: '6px 12px',
            borderRadius: '9999px',
          }}>
            <FileSpreadsheet style={{ width: 14, height: 14 }} />
            <span>CSV, XLSX, XLS</span>
          </div>
        </label>
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        padding: '16px',
        boxShadow: 'var(--shadow-sm)',
        animation: 'scaleIn 0.2s ease-out forwards',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{
          width: '44px',
          height: '44px',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--accent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <FileSpreadsheet style={{ width: 20, height: 20, color: 'white' }} />
        </div>
        <div>
          <p style={{ color: 'var(--text-primary)', fontWeight: 500, margin: 0 }}>{fileName}</p>
          <p style={{ color: 'var(--text-tertiary)', fontSize: '14px', margin: 0 }}>Ready to analyze</p>
        </div>
      </div>
      <button
        onClick={() => setFileName(null)}
        style={{
          width: '32px',
          height: '32px',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-tertiary)',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.2s ease-out',
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.color = 'var(--text-primary)'
          e.currentTarget.style.background = 'var(--bg-secondary)'
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.color = 'var(--text-tertiary)'
          e.currentTarget.style.background = 'transparent'
        }}
      >
        <X style={{ width: 16, height: 16 }} />
      </button>
    </div>
  )
}