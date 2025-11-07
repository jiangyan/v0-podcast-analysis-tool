"use client"

import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n"

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n()

  return (
    <div className="flex items-center gap-1 rounded-lg border bg-muted/50 p-1">
      <Button
        variant={locale === "en" ? "default" : "ghost"}
        size="sm"
        onClick={() => setLocale("en")}
        className="h-8 px-3"
      >
        EN
      </Button>
      <Button
        variant={locale === "zh-CN" ? "default" : "ghost"}
        size="sm"
        onClick={() => setLocale("zh-CN")}
        className="h-8 px-3"
      >
        简中
      </Button>
    </div>
  )
}
