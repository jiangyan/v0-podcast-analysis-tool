"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export type Locale = "en" | "zh-CN"

interface I18nContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

const translations = {
  en: {
    // Header
    "app.title": "Podcast Analysis Tool",
    "app.description": "Upload, transcribe, and analyze podcast content with AI",

    // Step Indicator
    "step.upload": "Upload Audio",
    "step.upload.desc": "Upload or paste URL",
    "step.transcribe": "Transcribe",
    "step.transcribe.desc": "Convert to text",
    "step.analyze": "Analyze",
    "step.analyze.desc": "AI analysis",
    "step.results": "Results",
    "step.results.desc": "View insights",

    // Audio Uploader
    "uploader.tab.upload": "Upload File",
    "uploader.tab.url": "Paste URL",
    "uploader.tab.transcript": "Paste Transcript",
    "uploader.fileUploadWarning.title": "File Upload Not Yet Configured",
    "uploader.fileUploadWarning.message": "Direct file upload requires storage backend setup (TOS/S3). Please use the 'Paste URL' tab with a publicly accessible audio URL instead.",
    "uploader.drop": "Drop audio file here, or click to browse",
    "uploader.formats": "Supports MP3, M4A, WAV, OGG",
    "uploader.url.label": "Audio URL",
    "uploader.url.placeholder": "https://example.com/podcast.mp3",
    "uploader.url.hint": "Enter a direct link to an audio file",
    "uploader.transcript.label": "Transcript (SRT JSON format)",
    "uploader.transcript.placeholder": 'Paste your transcript here (e.g., [{"content":"..."}])',
    "uploader.transcript.hint": "Paste the transcript from your .srt file - skip transcription and go directly to analysis",
    "uploader.continue": "Continue to Transcribe",
    "uploader.continueAnalysis": "Continue to Analysis",

    // Transcript Viewer
    "transcript.title": "Audio Transcription",
    "transcript.file": "File",
    "transcript.url": "URL",
    "transcript.ready": "Ready to transcribe your audio",
    "transcript.start": "Start Transcription",
    "transcript.status.init": "Initializing transcription...",
    "transcript.status.analyzing": "Analyzing audio format...",
    "transcript.status.processing": "Processing audio segments...",
    "transcript.status.generating": "Generating transcript...",
    "transcript.status.complete": "Transcription complete!",
    "transcript.processing": "Processing...",
    "transcript.preview": "Transcript Preview",
    "transcript.retranscribe": "Re-transcribe",
    "transcript.continue": "Continue to Analysis",

    // Analysis Config
    "analysis.title": "Configure Analysis",
    "analysis.description": "Review the AI analysis configuration and start the analysis",
    "analysis.prompt.label": "System Prompt",
    "analysis.prompt.placeholder": "Enter your analysis instructions...",
    "analysis.prompt.hint": "This is the predefined AI system prompt that will analyze your podcast transcript",
    "analysis.transcript.length": "Transcript Length",
    "analysis.transcript.chars": "characters",
    "analysis.status.init": "Initializing AI model...",
    "analysis.status.processing": "Processing transcript...",
    "analysis.status.extracting": "Extracting quantitative data...",
    "analysis.status.organizing": "Organizing results...",
    "analysis.status.complete": "Analysis complete!",
    "analysis.analyzing": "Analyzing with AI...",
    "analysis.start": "Start Analysis",

    // Analysis Result
    "results.title": "Analysis Results",
    "results.description": "AI-generated insights from your podcast transcript",
    "results.new": "Start New Analysis",

    // System prompts
    "system.prompt": "You are a professional data analysis assistant, skilled at extracting and organizing structured data information from conversational text. Please carefully analyze the text and ensure all quantitative data is extracted.",

    // Default prompt
    "prompt.default": `This is a podcast transcript. Please read the entire text, and in this dialogue record, extract all the information related to data quantification and organize it into a table. The table format is as follows:

| Dimension | Index | Values/Intervals | Unit | Explanation in the dialogue |`,
  },
  "zh-CN": {
    // Header
    "app.title": "播客分析工具",
    "app.description": "上传、转录并使用 AI 分析播客内容",

    // Step Indicator
    "step.upload": "上传音频",
    "step.upload.desc": "上传或粘贴链接",
    "step.transcribe": "转录",
    "step.transcribe.desc": "转换为文本",
    "step.analyze": "分析",
    "step.analyze.desc": "AI 分析",
    "step.results": "结果",
    "step.results.desc": "查看见解",

    // Audio Uploader
    "uploader.tab.upload": "上传文件",
    "uploader.tab.url": "粘贴链接",
    "uploader.tab.transcript": "粘贴转录文本",
    "uploader.fileUploadWarning.title": "文件上传功能尚未配置",
    "uploader.fileUploadWarning.message": "直接上传文件需要配置存储后端（TOS/S3）。请使用\"粘贴链接\"标签页，输入可公开访问的音频 URL。",
    "uploader.drop": "将音频文件拖放到这里，或点击浏览",
    "uploader.formats": "支持 MP3、M4A、WAV、OGG",
    "uploader.url.label": "音频链接",
    "uploader.url.placeholder": "https://example.com/podcast.mp3",
    "uploader.url.hint": "输入音频文件的直接链接",
    "uploader.transcript.label": "转录文本（SRT JSON 格式）",
    "uploader.transcript.placeholder": '在此粘贴您的转录文本（例如：[{"content":"..."}]）',
    "uploader.transcript.hint": "粘贴来自 .srt 文件的转录文本 - 跳过转录，直接进入分析",
    "uploader.continue": "继续转录",
    "uploader.continueAnalysis": "继续分析",

    // Transcript Viewer
    "transcript.title": "音频转录",
    "transcript.file": "文件",
    "transcript.url": "链接",
    "transcript.ready": "准备好转录您的音频",
    "transcript.start": "开始转录",
    "transcript.status.init": "初始化转录中...",
    "transcript.status.analyzing": "分析音频格式中...",
    "transcript.status.processing": "处理音频片段中...",
    "transcript.status.generating": "生成转录文本中...",
    "transcript.status.complete": "转录完成！",
    "transcript.processing": "处理中...",
    "transcript.preview": "转录文本预览",
    "transcript.retranscribe": "重新转录",
    "transcript.continue": "继续分析",

    // Analysis Config
    "analysis.title": "配置分析",
    "analysis.description": "查看 AI 分析配置并开始分析",
    "analysis.prompt.label": "系统提示词",
    "analysis.prompt.placeholder": "输入您的分析指令...",
    "analysis.prompt.hint": "这是预定义的 AI 系统提示词，将用于分析您的播客转录文本",
    "analysis.transcript.length": "转录文本长度",
    "analysis.transcript.chars": "字符",
    "analysis.status.init": "初始化 AI 模型中...",
    "analysis.status.processing": "处理转录文本中...",
    "analysis.status.extracting": "提取量化数据中...",
    "analysis.status.organizing": "整理结果中...",
    "analysis.status.complete": "分析完成！",
    "analysis.analyzing": "AI 分析中...",
    "analysis.start": "开始分析",

    // Analysis Result
    "results.title": "分析结果",
    "results.description": "AI 从您的播客转录文本中生成的见解",
    "results.new": "开始新分析",

    // System prompts
    "system.prompt": "你是一个专业的数据分析助手，擅长从对话文本中提取和整理结构化的数据信息。请仔细分析文本，确保提取所有的量化数据。",

    // Default prompt
    "prompt.default": `这是一段播客转录文本。请阅读全部文本，在这段对话记录中，提取所有与数据量化相关的信息，并整理成表格。表格格式如下：

| 维度 | 指标 | 数值/区间 | 单位 | 对话中的解释 |`,
  },
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en")

  const t = (key: string): string => {
    return (translations[locale] as Record<string, string>)[key] || key
  }

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider")
  }
  return context
}
