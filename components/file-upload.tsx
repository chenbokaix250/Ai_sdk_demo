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