"use client"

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

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">{t("results.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("results.description")}</p>
          </div>
          <Button onClick={onReset} variant="outline">
            {t("results.new")}
          </Button>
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
            }}
          >
            {result}
          </ReactMarkdown>
        </div>
      </div>
    </Card>
  )
}
