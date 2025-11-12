/**
 * LLM Analyzer Module - Real Implementation
 * Integrates with OpenAI GPT-5 with high reasoning mode and streaming
 */

export async function analyzeTranscript(
  transcript: string,
  systemPrompt: string,
  onProgress?: (type: string, message: string) => void,
  language: 'en' | 'zh-CN' = 'en'
): Promise<string> {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript, systemPrompt, language }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Analysis failed')
    }

    const reader = response.body?.getReader()
    const decoder = new TextDecoder()

    if (!reader) {
      throw new Error('No response stream')
    }

    let result = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value)
      const lines = chunk.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          
          if (data === '[DONE]') {
            return result
          }

          try {
            const json = JSON.parse(data)
            
            if (json.type === 'status') {
              onProgress?.('status', json.message)
            } else if (json.type === 'reasoning') {
              onProgress?.('reasoning', json.message)
            } else if (json.type === 'reasoning_progress') {
              onProgress?.('reasoning_progress', json.message)
            } else if (json.type === 'reasoning_complete') {
              onProgress?.('reasoning_complete', json.message)
            } else if (json.type === 'output_progress') {
              onProgress?.('output_progress', json.message)
            } else if (json.type === 'output_complete') {
              onProgress?.('output_complete', json.message)
            } else if (json.type === 'result') {
              result = json.data
            } else if (json.type === 'error') {
              throw new Error(json.message)
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    }

    return result
  } catch (error) {
    console.error('Analysis error:', error)
    throw error
  }
}
