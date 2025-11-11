# Podcast Analysis Tool - Technical Documentation

## Project Overview

A Next.js web application that transcribes audio files using Volcano Engine (ByteDance) and analyzes the transcripts using OpenAI GPT-5 with high reasoning mode to extract structured data.

**Tech Stack:**
- Next.js 16.0.0 (App Router)
- TypeScript 5.9.3
- React 19.2.0
- OpenAI SDK (GPT-5 Responses API)
- Volcano Engine Voice API v3

## Architecture

### Data Flow

```
Audio Input → Volcano Engine Transcription → SRT JSON → GPT-5 Analysis → Markdown Table
```

### Key Features

1. **Audio Transcription** (Volcano Engine)
   - Supports audio URL input
   - Real-time status polling
   - SRT JSON format output

2. **AI Analysis** (OpenAI GPT-5)
   - High reasoning mode for better accuracy
   - Structured JSON schema output
   - Streaming response with progress indicators

3. **Dev Mode** (NEW)
   - Paste transcript directly
   - Skip transcription step
   - Rapid testing and iteration

## API Implementations

### 1. Transcription API (`/api/transcribe`)

**Endpoint:** `https://openspeech.bytedance.com/api/v3/auc/lark/submit`

**Request Structure:**
```typescript
{
  Input: {
    Offline: {
      FileURL: string,
      FileType: "audio"
    }
  },
  Params: {
    AllActivate: false,
    SourceLang: "zh_cn",
    AudioTranscriptionEnable: true,
    AudioTranscriptionParams: {
      SpeakerIdentification: false,
      NumberOfSpeaker: 0
    },
    TranslationEnable: false,
    InformationExtractionEnabled: false,
    SummarizationEnabled: true,
    SummarizationParams: {
      Types: ["summary"]
    },
    ChapterEnabled: false
  }
}
```

**Headers:**
```typescript
{
  'X-Api-App-Key': FIRE_MOUNTAIN_APP_ID,
  'X-Api-Access-Key': FIRE_MOUNTAIN_ACCESS_TOKEN,
  'X-Api-Resource-Id': 'volc.lark.minutes',
  'X-Api-Request-Id': uuid,
  'X-Api-Sequence': '-1',
  'Content-Type': 'application/json'
}
```

**Response Handling:**
- Success: `X-Api-Status-Code: 20000000`
- Extract `TaskID` from `response.Data.TaskID`

### 2. Query API (`/api/transcribe/status`)

**Endpoint:** `https://openspeech.bytedance.com/api/v3/auc/lark/query`

**Method:** POST (not GET!)

**Request Body:**
```typescript
{
  TaskID: string
}
```

**Response Structure:**
- Status: `Data.Status === "running"` (processing) or completed
- SRT URL: `Data.Result.AudioTranscriptionFile`

### 3. Analysis API (`/api/analyze`)

**OpenAI Responses API** (GPT-5)

**Key Implementation:**
```typescript
client.responses.stream({
  model: 'gpt-5',
  input: [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ],
  reasoning: {
    effort: 'high'
  },
  text: {
    format: {
      name: 'structured_data_extraction',
      type: 'json_schema',
      strict: true,
      schema: {
        type: 'object',
        properties: {
          data_points: [...],
          summary: { type: 'string' }
        }
      }
    }
  }
})
```

**Event Types:**
- `response.reasoning.delta` - Reasoning in progress
- `response.reasoning.done` - Reasoning complete
- `response.output_text.delta` - Output generation (not used in current impl)
- `response.completed` - Complete, extract from `response.output[1].content[0].text`

**Critical:** Output is in the **message** item (index 1), not reasoning item (index 0)!

## Environment Variables

Required in `.env.local`:

```env
# Volcano Engine (ByteDance) Credentials
FIRE_MOUNTAIN_APP_ID=your_app_id
FIRE_MOUNTAIN_ACCESS_TOKEN=your_token

# OpenAI API Key (with GPT-5 access)
OPENAI_API_KEY=your_openai_key
```

## Key Files

### API Routes
- `app/api/transcribe/route.ts` - Submit transcription task
- `app/api/transcribe/status/route.ts` - Poll task status
- `app/api/analyze/route.ts` - GPT-5 analysis with streaming

### Components
- `components/audio-uploader.tsx` - 3-tab uploader (File/URL/Transcript)
- `components/transcript-viewer.tsx` - Shows transcription process
- `components/analysis-config.tsx` - Configure analysis prompt
- `components/analysis-result.tsx` - Display markdown with copy button

### Utilities
- `lib/llm-analyzer.ts` - Client-side streaming handler
- `lib/i18n.tsx` - Bilingual support (EN/CN)

## Common Issues & Solutions

### Issue 1: GPT-5 API Parameter Error
**Error:** `400 Unknown parameter: 'response_format'`

**Solution:** Use `text.format` instead of `response_format` in Responses API

### Issue 2: Empty Output
**Error:** `finalResponse()` returns empty object

**Solution:** Don't rely on `finalResponse()`, extract from completion event:
```typescript
response.output[1].content[0].text  // Message item, not reasoning item
```

### Issue 3: Transcription 404
**Error:** Volcano Engine returns 404

**Solution:**
- Use `/api/v3/auc/lark/submit` (not `/api/v1/uc`)
- Use POST for query (not GET)
- Correct request body structure with `Input.Offline`

## Development Workflow

### Quick Test (Recommended)
1. Go to app: `http://localhost:3000`
2. Click **"Paste Transcript"** tab
3. Paste content from your `.srt` file
4. Click **"Continue to Analysis"**
5. Wait ~4-5 minutes for GPT-5 reasoning
6. Copy markdown results

### Full Workflow
1. Upload audio file or paste URL
2. Wait for transcription (~varies by audio length)
3. Review transcript
4. Customize analysis prompt (optional)
5. Run analysis
6. Copy results

## Performance

- **Transcription**: Varies by audio length
- **Analysis**: ~4-5 minutes (GPT-5 high reasoning)
- **Token Usage**: ~9,000 tokens average (including reasoning tokens)
- **Reasoning Tokens**: ~7,000 tokens

## Python Reference

This Next.js app replicates the functionality of:
- `transcription.py` - Volcano Engine API
- `analysis.py` - OpenAI GPT-5 API

Both implementations produce identical results.

## Next Steps / TODOs

- [ ] Add file upload support (currently URL only)
- [ ] Add download button for results
- [ ] Support multiple audio formats
- [ ] Add batch processing
- [ ] Implement error recovery/retry logic
- [ ] Add usage tracking/analytics
- [ ] Optimize reasoning token usage

## Version History

### v1.0.0 (Current)
- ✅ Volcano Engine transcription working
- ✅ GPT-5 analysis with high reasoning
- ✅ Paste transcript feature (dev mode)
- ✅ Copy markdown button
- ✅ Bilingual UI (EN/CN)
- ✅ Clean production code

## Notes

1. **GPT-5 Access Required**: Ensure your OpenAI API key has access to GPT-5
2. **Reasoning Mode**: High reasoning mode significantly improves data extraction quality but increases cost
3. **SRT Format**: The app expects JSON array format from Volcano Engine, not standard SRT
4. **Streaming**: Server-Sent Events (SSE) used for real-time progress updates

## Support

For issues or questions:
- Check console logs in browser DevTools
- Check terminal logs where `pnpm dev` is running
- Review this documentation
- Compare with Python implementation as reference

---

**Last Updated:** 2025-11-08
**Maintained By:** Development Team
