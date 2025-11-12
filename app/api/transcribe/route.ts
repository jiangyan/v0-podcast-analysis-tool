import { NextRequest, NextResponse } from 'next/server'

interface TranscribeRequest {
  audioUrl: string
}

interface TaskResponse {
  task_id: string
  status: string
  result?: {
    srt_url: string
  }
}

const FIRE_MOUNTAIN_API = 'https://openspeech.bytedance.com/api/v3/auc/lark/submit'
const APP_KEY = process.env.VOLCENGINE_APP_KEY!
const ACCESS_KEY = process.env.VOLCENGINE_ACCESS_KEY!

export async function POST(req: NextRequest) {
  try {
    const { audioUrl }: TranscribeRequest = await req.json()

    console.log('Transcribe request received:', { audioUrl })

    if (!audioUrl) {
      return NextResponse.json({ error: 'Audio URL is required' }, { status: 400 })
    }

    // Validate URL format
    try {
      const url = new URL(audioUrl)
      
      // Check if it's a blob URL (not accessible by external APIs)
      if (url.protocol === 'blob:') {
        return NextResponse.json({ 
          error: 'Blob URLs are not supported', 
          message: 'Please upload the audio file to a public storage service (TOS, S3, etc.) and use the public URL, or use the "Paste URL" tab with a publicly accessible URL.'
        }, { status: 400 })
      }
      
      // Check if it's a data URL (not accessible by external APIs)
      if (audioUrl.startsWith('data:')) {
        return NextResponse.json({ 
          error: 'Data URLs are not supported', 
          message: 'Please upload the audio file to a public storage service (TOS, S3, etc.) and use the public URL.'
        }, { status: 400 })
      }
      
      // Check if it's localhost or internal IP (not accessible by external APIs)
      if (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname.match(/^192\.168\./)) {
        return NextResponse.json({ 
          error: 'Local URLs are not supported', 
          message: 'The audio file must be accessible from the internet. Please upload it to a public storage service (TOS, S3, CDN, etc.).'
        }, { status: 400 })
      }
    } catch (e) {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 })
    }

    const requestId = crypto.randomUUID()

    // Construct request body matching Python version exactly
    const requestBody = {
      Input: {
        Offline: {
          FileURL: audioUrl,
          FileType: "audio"
        }
      },
      Params: {
        AllActivate: false,
        SourceLang: "zh_cn",
        AudioTranscriptionEnable: true,
        AudioTranscriptionParams: {
          SpeakerIdentification: false,
          NumberOfSpeaker: 0
        },
        TranslationEnable: false,
        InformationExtractionEnabled: false,
        SummarizationEnabled: true,
        SummarizationParams: {
          Types: ["summary"]
        },
        ChapterEnabled: false
      }
    }

    // Step 1: Submit transcription task (matching Python exactly)
    const submitResponse = await fetch(FIRE_MOUNTAIN_API, {
      method: 'POST',
      headers: {
        'X-Api-App-Key': APP_KEY,
        'X-Api-Access-Key': ACCESS_KEY,
        'X-Api-Resource-Id': 'volc.lark.minutes',
        'X-Api-Request-Id': requestId,
        'X-Api-Sequence': '-1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    })

    // Check if the request was successful based on headers (like Python)
    const statusCode = submitResponse.headers.get('X-Api-Status-Code')
    
    console.log('Fire Mountain API Response:')
    console.log('Status code:', statusCode)
    console.log('Response status:', submitResponse.status)
    console.log('Response headers:', Object.fromEntries(submitResponse.headers.entries()))
    
    if (statusCode !== '20000000') {
      const errorText = await submitResponse.text()
      console.error('Fire Mountain API error:', errorText)
      console.error('Status code:', statusCode)
      return NextResponse.json(
        { error: 'Failed to submit transcription task', details: errorText, statusCode },
        { status: 400 }
      )
    }

    const submitData = await submitResponse.json()
    let taskId = ''

    console.log('Submit response data:', JSON.stringify(submitData, null, 2))

    // Extract TaskID from response (like Python)
    if (submitData && submitData.Data && submitData.Data.TaskID) {
      taskId = submitData.Data.TaskID
    }

    if (!taskId) {
      console.error('No task ID in response:', submitData)
      return NextResponse.json({ error: 'No task ID returned', response: submitData }, { status: 500 })
    }

    console.log('Task submitted successfully, TaskID:', taskId)

    // Return task ID for polling
    return NextResponse.json({ taskId, status: 'processing' })
  } catch (error) {
    console.error('Transcription error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
