"use client"

import { useState } from "react"
import { AudioUploader } from "@/components/audio-uploader"
import { TranscriptViewer } from "@/components/transcript-viewer"
import { AnalysisConfig } from "@/components/analysis-config"
import { AnalysisResult } from "@/components/analysis-result"
import { StepIndicator } from "@/components/step-indicator"
import { I18nProvider, useI18n } from "@/lib/i18n"
import { LanguageSwitcher } from "@/components/language-switcher"

type WorkflowStep = "upload" | "transcribe" | "analyze" | "results"

function PodcastAnalysisToolContent() {
  const { t } = useI18n()
  const [currentStep, setCurrentStep] = useState<WorkflowStep>("upload")
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [audioUrl, setAudioUrl] = useState<string>("")
  const [transcript, setTranscript] = useState<string>("")
  const [systemPrompt, setSystemPrompt] = useState<string>(t("prompt.default"))
  const [analysisResult, setAnalysisResult] = useState<string>("")

  const handleAudioSubmit = (file: File | null, url: string) => {
    setAudioFile(file)
    setAudioUrl(url)
    setCurrentStep("transcribe")
  }

  const handleTranscriptComplete = (transcriptText: string) => {
    setTranscript(transcriptText)
    setCurrentStep("analyze")
  }

  const handleTranscriptSubmit = (transcriptText: string) => {
    setTranscript(transcriptText)
    setCurrentStep("analyze")
  }

  const handleAnalysisComplete = (result: string) => {
    setAnalysisResult(result)
    setCurrentStep("results")
  }

  const handleReset = () => {
    setCurrentStep("upload")
    setAudioFile(null)
    setAudioUrl("")
    setTranscript("")
    setAnalysisResult("")
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">{t("app.title")}</h1>
            <p className="mt-2 text-muted-foreground">{t("app.description")}</p>
          </div>
          <LanguageSwitcher />
        </header>

        <StepIndicator currentStep={currentStep} />

        <div className="mt-8">
          {currentStep === "upload" && (
            <AudioUploader onSubmit={handleAudioSubmit} onTranscriptSubmit={handleTranscriptSubmit} />
          )}

          {currentStep === "transcribe" && (
            <TranscriptViewer
              audioFile={audioFile}
              audioUrl={audioUrl}
              onTranscriptComplete={handleTranscriptComplete}
            />
          )}

          {currentStep === "analyze" && (
            <AnalysisConfig
              transcript={transcript}
              systemPrompt={systemPrompt}
              onSystemPromptChange={setSystemPrompt}
              onAnalysisComplete={handleAnalysisComplete}
            />
          )}

          {currentStep === "results" && <AnalysisResult result={analysisResult} onReset={handleReset} />}
        </div>
      </div>
    </div>
  )
}

export default function PodcastAnalysisTool() {
  return (
    <I18nProvider>
      <PodcastAnalysisToolContent />
    </I18nProvider>
  )
}
