import { NextRequest, NextResponse } from 'next/server'

const QUERY_API = 'https://openspeech.bytedance.com/api/v3/auc/lark/query'
const APP_KEY = process.env.VOLCENGINE_APP_KEY!
const ACCESS_KEY = process.env.VOLCENGINE_ACCESS_KEY!

export async function GET(req: NextRequest) {
  try {
    const taskId = req.nextUrl.searchParams.get('taskId')

    if (!taskId) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
    }

    // Query task status - matching Python version (POST with TaskID in body)
    const queryBody = {
      TaskID: taskId
    }

    const queryResponse = await fetch(QUERY_API, {
      method: 'POST',
      headers: {
        'X-Api-App-Key': APP_KEY,
        'X-Api-Access-Key': ACCESS_KEY,
        'X-Api-Resource-Id': 'volc.lark.minutes',
        'X-Api-Sequence': '-1',
        'X-Api-Request-Id': '1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(queryBody),
    })

    // Check status code from headers
    const statusCode = queryResponse.headers.get('X-Api-Status-Code')
    
    if (statusCode !== '20000000') {
      const errorText = await queryResponse.text()
      return NextResponse.json({ error: 'Failed to query task status', details: errorText, statusCode }, { status: 400 })
    }

    const queryData = await queryResponse.json()

    console.log('Query response data:', JSON.stringify(queryData, null, 2))

    // Extract status from response (matching Python structure)
    let status = 'processing'
    let srtUrl: string | null = null

    if (queryData && queryData.Data) {
      const data = queryData.Data
      // Check Status field - "running" means still processing
      if (data.Status === 'running') {
        status = 'processing'
      } else if (data.Status === 'success') {
        // Task completed successfully, get the AudioTranscriptionFile URL
        status = 'completed'
        if (data.Result && data.Result.AudioTranscriptionFile) {
          srtUrl = data.Result.AudioTranscriptionFile
        }
      } else if (data.Status === 'failed') {
        status = 'failed'
      } else {
        // Unknown status, log it
        console.error('Unknown status:', data.Status, data)
        status = 'failed'
      }
    }

    if (status === 'completed' && srtUrl) {
      // Download SRT file
      const srtResponse = await fetch(srtUrl)
      const srtText = await srtResponse.text()

      return NextResponse.json({
        status: 'completed',
        transcript: srtText,
      })
    } else if (status === 'processing') {
      return NextResponse.json({
        status: 'processing',
        message: 'Transcription in progress',
      })
    } else {
      return NextResponse.json({
        status: 'failed',
        message: 'Transcription failed or unknown status',
        details: queryData,
      })
    }
  } catch (error) {
    console.error('Query error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
