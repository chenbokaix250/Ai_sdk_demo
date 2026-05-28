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