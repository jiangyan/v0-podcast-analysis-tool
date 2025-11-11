import OpenAI from 'openai'
import { NextRequest } from 'next/server'

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface DataPoint {
  dimension: string
  indicator: string
  value: string
  context: string
}

interface AnalysisRequest {
  transcript: string
  systemPrompt: string
}

export async function POST(req: NextRequest) {
  try {
    const { transcript, systemPrompt }: AnalysisRequest = await req.json()

    if (!transcript || !systemPrompt) {
      return new Response(JSON.stringify({ error: 'Transcript and system prompt are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // Parse SRT to plain text
    const plainText = parseSrtToText(transcript)

    // Create streaming response
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Send initial event
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'status', message: '🤖 正在调用OpenAI GPT-5 (高推理模式)...' })}\n\n`))

          // Create the streaming request matching Python's responses.stream() API
          const responseStream = await (client as any).responses.stream({
            model: 'gpt-5',
            input: [
              { role: 'system', content: '你是一个专业的数据分析助手，擅长从对话文本中提取和整理结构化的数据信息。请仔细分析文本，确保提取所有的量化数据。' },
              { role: 'user', content: `${systemPrompt}\n\n对话文本：\n${plainText}` },
            ],
            reasoning: {
              effort: 'high',
            },
            text: {
              format: {
                name: 'structured_data_extraction',
                type: 'json_schema',
                strict: true,
                schema: {
                  type: 'object',
                  properties: {
                    data_points: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          dimension: { type: 'string' },
                          indicator: { type: 'string' },
                          value: { type: 'string' },
                          context: { type: 'string' },
                        },
                        required: ['dimension', 'indicator', 'value', 'context'],
                        additionalProperties: false,
                      },
                    },
                    summary: { type: 'string' },
                  },
                  required: ['data_points', 'summary'],
                  additionalProperties: false,
                },
              },
            },
          })

          let reasoningStarted = false
          let outputStarted = false
          let accumulatedOutput = ''

          for await (const event of responseStream) {
            // Reasoning phase
            if (event.type === 'response.reasoning.delta') {
              if (!reasoningStarted) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'reasoning', message: '🧠 正在思考中' })}\n\n`))
                reasoningStarted = true
              } else {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'reasoning_progress', message: '.' })}\n\n`))
              }
            }

            // Reasoning complete
            if (event.type === 'response.reasoning.done') {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'reasoning_complete', message: '✓\n📝 正在生成结构化数据' })}\n\n`))
              outputStarted = true
            }

            // Output generation
            if (event.type === 'response.output_text.delta') {
              const ev = event as any
              const delta = ev.delta || ev.text || ev.content || ''

              if (delta && outputStarted) {
                accumulatedOutput += delta
              }

              if (outputStarted) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'output_progress', message: '.' })}\n\n`))
              }
            }

            // Completed
            if (event.type === 'response.completed') {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'output_complete', message: ' ✓\n' })}\n\n`))

              try {
                // If we didn't accumulate any output, extract from the completion event
                if (accumulatedOutput.length === 0) {
                  const ev = event as any
                  const output = ev.response?.output || ev.output

                  if (Array.isArray(output)) {
                    // Look for the message item (not reasoning)
                    for (const item of output) {
                      if (item.type === 'message' && item.content && Array.isArray(item.content)) {
                        for (const contentItem of item.content) {
                          if (contentItem.type === 'output_text' && contentItem.text) {
                            accumulatedOutput = contentItem.text
                            break
                          }
                        }
                        if (accumulatedOutput) break
                      }
                    }
                  }

                  if (!accumulatedOutput) {
                    throw new Error('Could not extract output text from response')
                  }
                }

                // Parse the JSON output
                const result = JSON.parse(accumulatedOutput)

                // Convert to markdown
                const markdown = convertToMarkdown(result)

                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'result', data: markdown })}\n\n`))
                controller.enqueue(encoder.encode('data: [DONE]\n\n'))
              } catch (parseError) {
                console.error('Analysis error:', parseError)
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', message: 'Failed to parse response: ' + (parseError instanceof Error ? parseError.message : 'Unknown error') })}\n\n`))
              }
              break
            }

            // Error - matching Python's event.type == "error"
            if (event.type === 'error') {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', message: (event as any).error.message })}\n\n`))
              break
            }
          }

          controller.close()
        } catch (error) {
          console.error('Analysis stream error:', error)
          const errorMessage = error instanceof Error ? error.message : 'Unknown error'
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', message: errorMessage })}\n\n`))
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}

function parseSrtToText(srt: string): string {
  try {
    const json = JSON.parse(srt)
    if (Array.isArray(json)) {
      return json.map((item) => item.content || '').join('\n')
    }
    return srt
  } catch {
    return srt
  }
}

function convertToMarkdown(result: { data_points: DataPoint[]; summary: string }): string {
  let markdown = '# 数据分析结果\n\n## 数据汇总表\n\n'
  markdown += '| 维度 | 指标 | 数值/区间 | 对话中的说明 |\n'
  markdown += '|------|------|-----------|-------------|\n'

  for (const point of result.data_points) {
    markdown += `| ${point.dimension} | ${point.indicator} | ${point.value} | ${point.context} |\n`
  }

  markdown += `\n## 数据分析总结\n\n${result.summary}\n`

  return markdown
}
