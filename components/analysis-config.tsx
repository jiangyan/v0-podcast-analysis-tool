"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { analyzeTranscript } from "@/lib/llm-analyzer"
import { useI18n } from "@/lib/i18n"

interface AnalysisConfigProps {
  transcript: string
  systemPrompt: string
  onSystemPromptChange: (prompt: string) => void
  onAnalysisComplete: (result: string) => void
}

export function AnalysisConfig({
  transcript,
  systemPrompt,
  onSystemPromptChange,
  onAnalysisComplete,
}: AnalysisConfigProps) {
  const { t, locale } = useI18n()
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState("")
  const [progressMessage, setProgressMessage] = useState("")

  // Get the predefined system prompt based on language
  const predefinedSystemPrompt = locale === 'zh-CN'
    ? '你是一个专业的数据分析助手，擅长从对话文本中提取和整理结构化的数据信息。请仔细分析文本，确保提取所有的量化数据。'
    : 'You are a professional data analysis assistant, skilled at extracting and organizing structured data information from conversational text. Please carefully analyze the text and ensure all quantitative data is extracted.'

  const startAnalysis = async () => {
    setIsAnalyzing(true)
    setProgress(0)
    setStatus(t("analysis.status.init"))
    setProgressMessage("")

    try {
      const result = await analyzeTranscript(transcript, t("prompt.default"), (type, message) => {
        if (type === 'status') {
          setStatus(message)
          setProgress(10)
        } else if (type === 'reasoning') {
          setStatus(message)
          setProgress(30)
          setProgressMessage('')
        } else if (type === 'reasoning_progress') {
          setProgressMessage((prev) => prev + message)
        } else if (type === 'reasoning_complete') {
          setStatus(message)
          setProgress(60)
          setProgressMessage('')
        } else if (type === 'output_progress') {
          setProgressMessage((prev) => prev + message)
          setProgress(Math.min(progress + 2, 95))
        } else if (type === 'output_complete') {
          setStatus(message)
          setProgress(100)
        }
      }, locale)

      setStatus(t("analysis.status.complete"))
      await new Promise((resolve) => setTimeout(resolve, 500))
      setIsAnalyzing(false)
      onAnalysisComplete(result)
    } catch (error) {
      setStatus(`错误: ${error instanceof Error ? error.message : 'Unknown error'}`)
      console.error('Analysis error:', error)
      setIsAnalyzing(false)
    }
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold">{t("analysis.title")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("analysis.description")}</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="system-prompt">{t("analysis.prompt.label")}</Label>
          <Textarea
            id="system-prompt"
            value={predefinedSystemPrompt}
            readOnly
            disabled
            rows={4}
            className="font-mono text-sm bg-muted/50 cursor-not-allowed"
          />
          <p className="text-xs text-muted-foreground">{t("analysis.prompt.hint")}</p>
        </div>

        <div className="rounded-lg border bg-muted/30 p-4">
          <p className="text-sm font-medium">{t("analysis.transcript.length")}</p>
          <p className="mt-1 text-2xl font-semibold">
            {transcript.length.toLocaleString()} {t("analysis.transcript.chars")}
          </p>
        </div>

        {isAnalyzing && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground whitespace-pre-wrap">
                  {status}
                  {progressMessage}
                </span>
                <span className="font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-muted border-t-primary" />
              {t("analysis.analyzing")}
            </div>
          </div>
        )}

        {!isAnalyzing && (
          <div className="flex justify-end">
            <Button onClick={startAnalysis} size="lg">
              {t("analysis.start")}
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}
