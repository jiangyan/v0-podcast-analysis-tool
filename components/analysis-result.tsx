"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { useI18n } from "@/lib/i18n"

interface AnalysisResultProps {
  result: string
  onReset: () => void
}

export function AnalysisResult({ result, onReset }: AnalysisResultProps) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">{t("results.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("results.description")}</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleCopy} variant="outline">
              {copied ? "✓ Copied!" : "📋 Copy Markdown"}
            </Button>
            <Button onClick={onReset} variant="outline">
              {t("results.new")}
            </Button>
          </div>
        </div>

        <div className="prose prose-sm dark:prose-invert max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              table: ({ node, ...props }) => (
                <div className="my-6 w-full overflow-auto">
                  <table className="w-full border-collapse" {...props} />
                </div>
              ),
              thead: ({ node, ...props }) => <thead className="bg-muted" {...props} />,
              th: ({ node, ...props }) => (
                <th className="border border-border px-4 py-3 text-left text-sm font-semibold" {...props} />
              ),
              td: ({ node, ...props }) => <td className="border border-border px-4 py-3 text-sm" {...props} />,
              tr: ({ node, ...props }) => <tr className="hover:bg-muted/50" {...props} />,
              blockquote: ({ node, ...props }) => (
                <blockquote
                  className="my-6 border-l-4 border-primary bg-muted/50 py-3 px-4 italic rounded-r-lg"
                  {...props}
                />
              ),
              // Disable strikethrough - render as normal text
              del: ({ node, ...props }) => <span {...props} />,
            }}
          >
            {result}
          </ReactMarkdown>
        </div>
      </div>
    </Card>
  )
}
