"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useI18n } from "@/lib/i18n"

interface AudioUploaderProps {
  onSubmit: (file: File | null, url: string) => void
  onTranscriptSubmit?: (transcript: string) => void
}

export function AudioUploader({ onSubmit, onTranscriptSubmit }: AudioUploaderProps) {
  const { t } = useI18n()
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState("")
  const [transcript, setTranscript] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const [activeTab, setActiveTab] = useState<"upload" | "url" | "transcript">("upload")

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && (droppedFile.type.startsWith("audio/") || droppedFile.name.match(/\.(mp3|m4a|wav|ogg)$/i))) {
      setFile(droppedFile)
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleSubmit = () => {
    if (activeTab === "upload" && file) {
      onSubmit(file, "")
    } else if (activeTab === "url" && url) {
      onSubmit(null, url)
    } else if (activeTab === "transcript" && transcript && onTranscriptSubmit) {
      onTranscriptSubmit(transcript)
    }
  }

  const isValid =
    (activeTab === "upload" && file) ||
    (activeTab === "url" && url.trim()) ||
    (activeTab === "transcript" && transcript.trim())

  return (
    <Card className="p-6">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "upload" | "url" | "transcript")}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upload">{t("uploader.tab.upload")}</TabsTrigger>
          <TabsTrigger value="url">{t("uploader.tab.url")}</TabsTrigger>
          <TabsTrigger value="transcript">{t("uploader.tab.transcript")}</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-4">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors ${
              isDragging ? "border-primary bg-primary/5" : "border-muted hover:border-muted-foreground/50"
            }`}
          >
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <svg className="h-6 w-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">{file ? file.name : t("uploader.drop")}</p>
                <p className="text-xs text-muted-foreground">{t("uploader.formats")}</p>
              </div>
              <input
                id="file-upload"
                type="file"
                accept="audio/*,.mp3,.m4a,.wav,.ogg"
                onChange={handleFileChange}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="url" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="audio-url">{t("uploader.url.label")}</Label>
            <Input
              id="audio-url"
              type="url"
              placeholder={t("uploader.url.placeholder")}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">{t("uploader.url.hint")}</p>
          </div>
        </TabsContent>

        <TabsContent value="transcript" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="transcript-text">{t("uploader.transcript.label")}</Label>
            <Textarea
              id="transcript-text"
              placeholder={t("uploader.transcript.placeholder")}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={10}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">{t("uploader.transcript.hint")}</p>
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-6 flex justify-end">
        <Button onClick={handleSubmit} disabled={!isValid} size="lg">
          {activeTab === "transcript" ? t("uploader.continueAnalysis") : t("uploader.continue")}
        </Button>
      </div>
    </Card>
  )
}
