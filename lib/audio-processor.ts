/**
 * Audio Processor Module - Real Implementation
 * Integrates with Fire Mountain (Volcano Engine) Speech-to-Text API
 */

export async function transcribeAudio(
  file: File | null,
  url: string,
  onProgress?: (status: string, progress: number) => void
): Promise<string> {
  try {
    // Use URL directly (file upload would require additional backend logic)
    const audioUrl = url || (file ? URL.createObjectURL(file) : '')
    
    if (!audioUrl) {
      throw new Error('No audio URL provided')
    }

    onProgress?.('提交转录任务...', 10)

    // Submit transcription task
    const submitResponse = await fetch('/api/transcribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioUrl }),
    })

    if (!submitResponse.ok) {
      const error = await submitResponse.json()
      throw new Error(error.error || 'Failed to submit transcription task')
    }

    const { taskId } = await submitResponse.json()
    onProgress?.('转录中...', 30)

    // Poll for results
    let attempts = 0
    const maxAttempts = 60 // 5 minutes max

    while (attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 5000)) // Poll every 5 seconds
      
      const statusResponse = await fetch(`/api/transcribe/status?taskId=${taskId}`)
      const statusData = await statusResponse.json()

      if (statusData.status === 'completed') {
        onProgress?.('转录完成!', 100)
        return statusData.transcript
      } else if (statusData.status === 'failed') {
        throw new Error('Transcription failed')
      } else {
        // Still processing
        const progress = Math.min(30 + (attempts * 2), 90)
        onProgress?.('处理中...', progress)
      }

      attempts++
    }

    throw new Error('Transcription timeout')
  } catch (error) {
    console.error('Transcription error:', error)
    throw error
  }
}
