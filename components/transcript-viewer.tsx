"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { transcribeAudio } from "@/lib/audio-processor"
import { useI18n } from "@/lib/i18n"

interface TranscriptViewerProps {
  audioFile: File | null
  audioUrl: string
  onTranscriptComplete: (transcript: string) => void
}

export function TranscriptViewer({ audioFile, audioUrl, onTranscriptComplete }: TranscriptViewerProps) {
  const { t } = useI18n()
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState("")
  const [transcript, setTranscript] = useState("")

  const startTranscription = async () => {
    setIsProcessing(true)
    setProgress(0)
    setStatus(t("transcript.status.init"))

    await new Promise((resolve) => setTimeout(resolve, 800))
    setProgress(25)
    setStatus(t("transcript.status.analyzing"))

    await new Promise((resolve) => setTimeout(resolve, 1000))
    setProgress(50)
    setStatus(t("transcript.status.processing"))

    await new Promise((resolve) => setTimeout(resolve, 1200))
    setProgress(75)
    setStatus(t("transcript.status.generating"))

    const result = await transcribeAudio(audioFile, audioUrl)

    setProgress(100)
    setStatus(t("transcript.status.complete"))
    setTranscript(result)
    setIsProcessing(false)
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold">{t("transcript.title")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {audioFile ? `${t("transcript.file")}: ${audioFile.name}` : `${t("transcript.url")}: ${audioUrl}`}
          </p>
        </div>

        {!transcript && !isProcessing && (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="mb-4 text-muted-foreground">{t("transcript.ready")}</p>
            <Button onClick={startTranscription} size="lg">
              {t("transcript.start")}
            </Button>
          </div>
        )}

        {isProcessing && (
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
              {t("transcript.processing")}
            </div>
          </div>
        )}

        {transcript && (
          <>
            <div className="space-y-2">
              <Label className="text-sm font-medium">{t("transcript.preview")}</Label>
              <div className="rounded-lg border bg-muted/30 p-4">
                <pre className="max-h-96 overflow-auto whitespace-pre-wrap text-sm leading-relaxed">{transcript}</pre>
              </div>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={startTranscription}>
                {t("transcript.retranscribe")}
              </Button>
              <Button onClick={() => onTranscriptComplete(transcript)} size="lg">
                {t("transcript.continue")}
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  )
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={className}>{children}</label>
}
