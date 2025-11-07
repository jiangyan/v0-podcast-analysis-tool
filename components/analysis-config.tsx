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
  const { t } = useI18n()
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState("")

  const startAnalysis = async () => {
    setIsAnalyzing(true)
    setProgress(0)
    setStatus(t("analysis.status.init"))

    await new Promise((resolve) => setTimeout(resolve, 600))
    setProgress(20)
    setStatus(t("analysis.status.processing"))

    await new Promise((resolve) => setTimeout(resolve, 1000))
    setProgress(50)
    setStatus(t("analysis.status.extracting"))

    await new Promise((resolve) => setTimeout(resolve, 1200))
    setProgress(80)
    setStatus(t("analysis.status.organizing"))

    const result = await analyzeTranscript(transcript, systemPrompt)

    setProgress(100)
    setStatus(t("analysis.status.complete"))

    await new Promise((resolve) => setTimeout(resolve, 500))
    setIsAnalyzing(false)
    onAnalysisComplete(result)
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
            value={systemPrompt}
            onChange={(e) => onSystemPromptChange(e.target.value)}
            rows={8}
            className="font-mono text-sm"
            placeholder={t("analysis.prompt.placeholder")}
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
                <span className="text-muted-foreground">{status}</span>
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
