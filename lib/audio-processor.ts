/**
 * Audio Processor Module - Real Implementation
 * Integrates with Volcengine (Fire Mountain) Speech-to-Text API
 */

export async function transcribeAudio(
  file: File | null,
  url: string,
  onProgress?: (status: string, progress: number) => void,
  language: 'en' | 'zh-CN' = 'zh-CN'
): Promise<string> {
  const messages = {
    en: {
      submitting: 'Submitting transcription task...',
      transcribing: 'Transcribing...',
      processing: 'Processing...',
      completed: 'Transcription complete!',
      noUrl: 'No audio URL provided',
      submitFailed: 'Failed to submit transcription task',
      transcriptionFailed: 'Transcription failed',
      timeout: 'Transcription timeout'
    },
    'zh-CN': {
      submitting: '提交转录任务...',
      transcribing: '转录中...',
      processing: '处理中...',
      completed: '转录完成!',
      noUrl: '未提供音频 URL',
      submitFailed: '提交转录任务失败',
      transcriptionFailed: '转录失败',
      timeout: '转录超时'
    }
  }

  const msg = messages[language]

  try {
    let audioUrl = url

    // If a file is provided, upload it to R2 first
    if (file && !url) {
      onProgress?.(language === 'zh-CN' ? '上传音频文件到云存储...' : 'Uploading audio file to cloud storage...', 5)
      
      const formData = new FormData()
      formData.append('file', file)
      
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      
      if (!uploadResponse.ok) {
        const error = await uploadResponse.json()
        throw new Error(error.error || (language === 'zh-CN' ? '文件上传失败' : 'File upload failed'))
      }
      
      const uploadData = await uploadResponse.json()
      audioUrl = uploadData.url
      
      console.log('File uploaded successfully:', uploadData)
    }
    
    // Use URL directly
    if (!audioUrl) {
      throw new Error(msg.noUrl)
    }

    onProgress?.(msg.submitting, 10)

    // Submit transcription task
    const submitResponse = await fetch('/api/transcribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioUrl }),
    })

    if (!submitResponse.ok) {
      const error = await submitResponse.json()
      throw new Error(error.error || msg.submitFailed)
    }

    const { taskId } = await submitResponse.json()
    onProgress?.(msg.transcribing, 30)

    // Poll for results
    let attempts = 0
    const maxAttempts = 60 // 5 minutes max

    while (attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 5000)) // Poll every 5 seconds
      
      const statusResponse = await fetch(`/api/transcribe/status?taskId=${taskId}`)
      const statusData = await statusResponse.json()

      console.log('Status check attempt', attempts, ':', statusData)

      if (statusData.status === 'completed') {
        onProgress?.(msg.completed, 100)
        return statusData.transcript
      } else if (statusData.status === 'failed') {
        const errorDetails = statusData.details ? JSON.stringify(statusData.details) : statusData.message
        throw new Error(`${msg.transcriptionFailed}: ${errorDetails}`)
      } else {
        // Still processing
        const progress = Math.min(30 + (attempts * 2), 90)
        onProgress?.(msg.processing, progress)
      }

      attempts++
    }

    throw new Error(msg.timeout)
  } catch (error) {
    console.error('Transcription error:', error)
    throw error
  }
}
