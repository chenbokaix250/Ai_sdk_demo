import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { question, response, rating } = body

    if (!question || !response || rating === undefined) {
      return NextResponse.json(
        { error: 'Missing question, response, or rating' },
        { status: 400 }
      )
    }

    if (rating !== 0 && rating !== 1) {
      return NextResponse.json(
        { error: 'Rating must be 0 or 1' },
        { status: 400 }
      )
    }

    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000'

    const resp = await fetch(`${backendUrl}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, response, rating }),
    })

    if (!resp.ok) {
      throw new Error('Backend request failed')
    }

    const result = await resp.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error('Feedback error:', error)
    return NextResponse.json(
      { error: 'Failed to submit feedback' },
      { status: 500 }
    )
  }
}