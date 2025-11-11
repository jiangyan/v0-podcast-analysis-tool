# Podcast Analysis Tool - Next.js Implementation

A Next.js web application that transcribes audio podcasts and analyzes them using OpenAI GPT-5 with high reasoning mode, extracting structured data into organized tables.

*Originally scaffolded with [v0.app](https://v0.app), enhanced with real AI integrations*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/jiangyans-projects/v0-podcast-analysis-tool)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/s9VxSJ2yfpw)

## Features

- 🎙️ **Audio Transcription**: Fire Mountain (Volcano Engine) Speech-to-Text API for Chinese audio
- 🤖 **AI-Powered Analysis**: OpenAI GPT-5 with high reasoning mode and real-time streaming
- 📊 **Structured Output**: Organized markdown tables with quantitative data extraction
- ⚡ **Real-time Progress**: See AI thinking process with streaming indicators

## Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Create `.env.local`:

```env
FIRE_MOUNTAIN_APP_ID=your_app_id_here
FIRE_MOUNTAIN_ACCESS_TOKEN=your_access_token_here
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **APIs**: Fire Mountain (transcription), OpenAI GPT-5 (analysis)
- **Streaming**: Server-Sent Events for real-time progress

## API Routes

### Transcription
- `POST /api/transcribe` - Submit audio for transcription
- `GET /api/transcribe/status?taskId=xxx` - Check status

### Analysis
- `POST /api/analyze` - Stream GPT-5 analysis with reasoning indicators

## Project Structure

```
app/
  ├── api/              # API routes
  │   ├── transcribe/   # Fire Mountain integration
  │   └── analyze/      # GPT-5 streaming analysis
  ├── page.tsx          # Main app
  └── layout.tsx
components/             # React components
lib/                    # Business logic
  ├── audio-processor.ts
  └── llm-analyzer.ts
```

## Streaming Progress

The app shows real-time AI progress:
- 🧠 **Reasoning**: "正在思考中..." with animated dots
- 📝 **Output**: "正在生成结构化数据..." with progress
- ✓ **Complete**: Checkmarks when done

## Example

Input: Podcast audio URL
Output: Structured markdown table with:
- Dimensions (e.g., "宏观经济", "投资规模")
- Indicators (e.g., "GDP增长率", "OpenAI投资")
- Values (e.g., "0.1%", "1.4万亿美元")
- Context from original transcript

See `analysis_20251107-170742.md` for real example with 100+ extracted data points.

## Development

```bash
pnpm lint      # Lint code
pnpm build     # Build for production
pnpm start     # Start production server
```

## Deployment

Your project is live at:
**[https://vercel.com/jiangyans-projects/v0-podcast-analysis-tool](https://vercel.com/jiangyans-projects/v0-podcast-analysis-tool)**

## Credits

- UI scaffolded with [v0.dev](https://v0.dev)
- [Fire Mountain (Volcano Engine)](https://www.volcengine.com/) - Chinese audio transcription
- [OpenAI GPT-5](https://openai.com/) - Intelligent analysis with reasoning

## Build your app

Continue building your app on:

**[https://v0.app/chat/s9VxSJ2yfpw](https://v0.app/chat/s9VxSJ2yfpw)**

## How It Works

1. Create and modify your project using [v0.app](https://v0.app)
2. Deploy your chats from the v0 interface
3. Changes are automatically pushed to this repository
4. Vercel deploys the latest version from this repository
