'use client'

interface DataPreviewProps {
  data: any[]
}

export default function DataPreview({ data }: DataPreviewProps) {
  if (!data || data.length === 0) return null

  const columns = Object.keys(data[0])
  const previewData = data.slice(0, 10)

  return (
    <div
      style={{
        width: '100%',
        overflow: 'hidden',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        background: 'var(--bg-elevated)',
        boxShadow: 'var(--shadow-sm)',
        animation: 'fadeInUp 0.4s ease-out forwards',
      }}
    >
      {/* Window controls header */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF5F57' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FEBC2E' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#28C840' }} />
          <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontWeight: 500, marginLeft: '8px' }}>
            Preview
          </span>
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: columns.length * 100 }}>
          <thead>
            <tr style={{ background: 'var(--bg-secondary)' }}>
              {columns.map((col, i) => (
                <th
                  key={col}
                  style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    whiteSpace: 'nowrap',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewData.map((row, rowIdx) => (
              <tr
                key={rowIdx}
                style={{
                  background: rowIdx % 2 === 0 ? 'var(--bg-elevated)' : 'rgba(244, 243, 240, 0.3)',
                  transition: 'background 0.15s ease-out',
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(212, 165, 116, 0.05)'}
                onMouseOut={(e) => e.currentTarget.style.background = rowIdx % 2 === 0 ? 'var(--bg-elevated)' : 'rgba(244, 243, 240, 0.3)'}
              >
                {columns.map((col) => (
                  <td
                    key={col}
                    style={{
                      padding: '12px 16px',
                      fontSize: '13px',
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    {row[col] !== null && row[col] !== undefined ? String(row[col]) : ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {data.length > 10 && (
        <div style={{
          padding: '10px 16px',
          fontSize: '12px',
          color: 'var(--text-tertiary)',
          background: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border)',
          borderRadius: '0 0 var(--radius-xl) var(--radius-xl)',
        }}>
          Showing <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>10</span> of{' '}
          <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>{data.length.toLocaleString()}</span> rows
        </div>
      )}
    </div>
  )
}