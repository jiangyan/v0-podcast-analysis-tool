# Podcast Analysis Tool

Next.js web app that transcribes audio and extracts structured data using Volcano Engine + GPT-5.

## Features

**3 Input Methods:**
- 📁 **Upload Audio File**: Drag & drop files (MP3, WAV, M4A, OGG, FLAC, AAC, max 1GB) → auto-upload to R2
- 🔗 **Paste Audio URL**: Direct URL to audio file (no upload needed)
- 📝 **Paste Transcript**: Skip transcription, go straight to analysis (dev mode)

**Processing:**
- 🎙️ **Transcription**: Volcano Engine API for audio-to-text
- 🤖 **AI Analysis**: GPT-5 high reasoning mode extracts structured data
- 📊 **Output**: Clean markdown tables with copy button
- 🌐 **Bilingual**: English/Chinese UI

## Quick Start

```bash
pnpm install
pnpm dev
```

Create `.env.local`:

```env
# Volcano Engine
VOLCENGINE_APP_KEY=your_app_key
VOLCENGINE_ACCESS_KEY=your_access_token

# OpenAI
OPENAI_API_KEY=your_openai_key

# Cloudflare R2
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key_id
R2_SECRET_ACCESS_KEY=your_secret_key
R2_BUCKET_NAME=your_bucket_name
# IMPORTANT: Use R2.dev subdomain (NOT custom domains) for China connectivity
R2_PUBLIC_URL=https://pub-xxxxx.r2.dev
```

Open http://localhost:3000

## Usage

**Option 1: Upload Audio File**
1. Drag & drop or select audio file → auto-uploads to R2
2. Transcribe with Volcano Engine (~varies by length)
3. Analyze with GPT-5 (~4-5 min)
4. Copy markdown results

**Option 2: Paste Audio URL**
1. Paste direct URL to audio file
2. Transcribe with Volcano Engine (~varies by length)
3. Analyze with GPT-5 (~4-5 min)
4. Copy markdown results

**Option 3: Paste Transcript (Dev Mode)**
1. Paste pre-transcribed text (SRT format)
2. Skip transcription → straight to analysis
3. Analyze with GPT-5 (~4-5 min)
4. Copy markdown results

## Tech Stack

- Next.js 16, React 19, TypeScript, Tailwind CSS
- Cloudflare R2 (file storage)
- Volcano Engine (transcription)
- OpenAI GPT-5 Responses API (analysis)

## Project Structure

```
app/api/upload/         # R2 file upload
app/api/transcribe/     # Volcano Engine integration
app/api/analyze/        # GPT-5 streaming analysis
components/             # UI components
lib/                    # Business logic
```

See [CLAUDE.md](./CLAUDE.md) for technical documentation.
