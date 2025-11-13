# Podcast Analysis Tool - Technical Docs

Next.js app for audio transcription (Volcano Engine) + structured data extraction (GPT-5).

## Tech Stack

- Next.js 16, React 19, TypeScript
- Cloudflare R2 (file storage)
- Volcano Engine Voice API v3 (transcription)
- OpenAI GPT-5 Responses API (analysis)

## Architecture

**3 Input Methods:**
1. **File Upload**: File → R2 Storage → Volcano Transcription → GPT-5 Analysis → Markdown
2. **URL Input**: Audio URL → Volcano Transcription → GPT-5 Analysis → Markdown
3. **Transcript Paste**: Text → GPT-5 Analysis → Markdown (skip transcription)

## API Reference

### 1. Upload API (`/api/upload`)

**Endpoint:** `POST /api/upload`

**Request:** FormData with `file` (MP3, WAV, M4A, OGG, FLAC, AAC, max 1GB)

**Response:**
```json
{
  "success": true,
  "url": "https://your-bucket.r2.dev/audio/...",
  "fileName": "audio.mp3",
  "fileSize": 20107944
}
```

**Config:** S3Client with `forcePathStyle: true`, 5-min timeout

---

### 2. Transcription API (`/api/transcribe`)

**Endpoint:** `https://openspeech.bytedance.com/api/v3/auc/lark/submit`

**Headers:**
```
X-Api-App-Key: VOLCENGINE_APP_KEY
X-Api-Access-Key: VOLCENGINE_ACCESS_KEY
X-Api-Resource-Id: volc.lark.minutes
X-Api-Request-Id: <uuid>
X-Api-Sequence: -1
```

**Request:**
```json
{
  "Input": {
    "Offline": {
      "FileURL": "https://...",
      "FileType": "audio"
    }
  },
  "Params": {
    "SourceLang": "zh_cn",
    "AudioTranscriptionEnable": true,
    "SummarizationEnabled": true
  }
}
```

**Response:** `Data.TaskID`

---

### 3. Status API (`/api/transcribe/status`)

**Endpoint:** `https://openspeech.bytedance.com/api/v3/auc/lark/query` (POST)

**Request:**
```json
{ "TaskID": "xxx" }
```

**Response:**
- `Data.Status === "running"` → processing
- `Data.Status === "completed"` → `Data.Result.AudioTranscriptionFile` (SRT URL)

---

### 4. Analysis API (`/api/analyze`)

**OpenAI Responses API** streaming with GPT-5 high reasoning

**Request:**
```typescript
client.responses.stream({
  model: 'gpt-5',
  input: [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: transcript }
  ],
  reasoning: { effort: 'high' },
  text: {
    format: {
      type: 'json_schema',
      strict: true,
      schema: { /* data extraction schema */ }
    }
  }
})
```

**Events:**
- `response.reasoning.delta` → reasoning in progress
- `response.completed` → extract from `response.output[1].content[0].text`

**Note:** Output is in message item (index 1), NOT reasoning item (index 0)

---

## Environment Variables

```env
# Volcano Engine
VOLCENGINE_APP_KEY=your_app_key
VOLCENGINE_ACCESS_KEY=your_access_token

# OpenAI
OPENAI_API_KEY=your_openai_key

# Cloudflare R2 (create token with Admin Read & Write)
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key_id
R2_SECRET_ACCESS_KEY=your_secret_access_key
R2_BUCKET_NAME=your_bucket_name
R2_PUBLIC_URL=https://your-bucket.r2.dev
```

**R2 Setup:**
1. Create API token with **Admin Read & Write** permissions
2. Use S3-compatible credentials (Access Key ID + Secret)
3. Enable **R2.dev subdomain** for your bucket (not custom domain)
   - Go to R2 Dashboard → Your Bucket → Settings
   - Enable "Public R2.dev subdomain"
   - Use `https://pub-xxxxx.r2.dev` format (NOT custom domains)
   - **Why:** Volcano Engine (China-based) can reach R2.dev but may timeout on custom domains

---

## Key Files

```
app/api/upload/route.ts               # R2 upload
app/api/transcribe/route.ts           # Submit transcription
app/api/transcribe/status/route.ts    # Poll status
app/api/analyze/route.ts              # GPT-5 streaming

components/audio-uploader.tsx         # 3-tab uploader (File/URL/Transcript)
components/transcript-viewer.tsx      # Transcription UI
components/analysis-config.tsx        # Prompt config
components/analysis-result.tsx        # Markdown display (strikethrough disabled)

lib/audio-processor.ts                # Upload → Transcribe workflow
lib/llm-analyzer.ts                   # Streaming handler
lib/i18n.tsx                          # EN/CN translations
```

---

## Common Issues

### 1. R2 401 Unauthorized
- Ensure token has **Admin Read & Write** (not just Object Read & Write)
- Verify `forcePathStyle: true` in S3Client config
- Check bucket is in same account as API token

### 2. GPT-5 Empty Output
- Extract from `response.output[1].content[0].text` (message item, not reasoning)
- Don't use `finalResponse()` - it's unreliable

### 3. Volcano Timeout (55000000 / error_code=1204)
- **Problem**: Volcano Engine cannot reach your R2 custom domain
- **Solution**: Use R2.dev subdomain instead of custom domains
- Enable in: R2 Dashboard → Bucket → Settings → Public R2.dev subdomain
- Update `R2_PUBLIC_URL` to use `https://pub-xxxxx.r2.dev` format
- **Why**: Better network connectivity from China to Cloudflare's R2.dev infrastructure

### 4. Volcano 404 Error
- Use `/api/v3/auc/lark/submit` endpoint
- Query endpoint is POST, not GET
- Correct request body structure: `Input.Offline.FileURL`

### 5. Strikethrough in Markdown
- Added `del: ({ ...props }) => <span {...props} />` to disable GFM strikethrough

---

## Development

```bash
pnpm dev        # Start dev server
pnpm build      # Build for production
pnpm lint       # Lint code
```

**Testing the 3 input methods:**

*Method 1 - File Upload:*
1. Go to "Upload File" tab
2. Drag & drop audio file
3. Wait for R2 upload → transcription → analysis

*Method 2 - URL Input:*
1. Go to "Paste URL" tab
2. Paste audio URL
3. Wait for transcription → analysis

*Method 3 - Transcript (fastest):*
1. Go to "Paste Transcript" tab
2. Paste SRT/transcript content
3. Skip transcription → direct to analysis

---

## Performance

- **Upload**: Varies by file size
- **Transcription**: Varies by audio length
- **Analysis**: ~4-5 min (GPT-5 high reasoning, ~9k tokens total)

---

## Version History

**v1.1.0** (2025-11-12)
- ✅ R2 file upload integration
- ✅ Support MP3, WAV, M4A, OGG, FLAC, AAC (up to 1GB)
- ✅ Fixed strikethrough rendering in markdown

**v1.0.0**
- ✅ Volcano transcription
- ✅ GPT-5 high reasoning analysis
- ✅ Paste transcript (dev mode)
- ✅ Bilingual UI (EN/CN)
