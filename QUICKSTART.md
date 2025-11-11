# Quick Start Guide

## Prerequisites
- Node.js 18+ installed
- pnpm (or npm) installed
- API keys ready

## Installation Steps

### 1. Navigate to Project
```bash
cd v0-podcast-analysis-tool
```

### 2. Install Dependencies
```bash
pnpm install
```

This will install:
- Next.js 16
- React 19
- OpenAI SDK
- Tailwind CSS
- Radix UI components
- All other dependencies

### 3. Configure Environment Variables

Copy the example file:
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your API keys:
```env
# Get from https://www.volcengine.com/
FIRE_MOUNTAIN_APP_ID=3248228220
FIRE_MOUNTAIN_ACCESS_TOKEN=your_fire_mountain_token_here

# Get from https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-proj-your_openai_key_here
```

### 4. Run Development Server
```bash
pnpm dev
```

The app will start at: **http://localhost:3000**

### 5. Test the Application

#### Test Transcription:
1. Open http://localhost:3000
2. Paste an audio URL (e.g., mp3 podcast link)
3. Click "Start Transcription"
4. Watch progress and preview transcript

#### Test Analysis:
1. After transcription completes
2. Review/edit the system prompt
3. Click "Start Analysis"
4. Watch the AI thinking process:
   - 🧠 "正在思考中..." with dots
   - 📝 "正在生成结构化数据..." with dots
   - ✓ Checkmarks when complete
5. View structured markdown results

## Troubleshooting

### Dependencies Issues
If you see compile errors:
```bash
rm -rf node_modules
rm pnpm-lock.yaml  # or package-lock.json if using npm
pnpm install
```

### API Issues

**Transcription fails:**
- Check Fire Mountain credentials in `.env.local`
- Verify audio URL is accessible
- Check console for error messages

**Analysis fails:**
- Check OpenAI API key in `.env.local`
- Verify you have GPT-5 access
- Check OpenAI API status

### TypeScript Errors
The project should compile without errors. If you see type errors:
```bash
pnpm build
```

Fix any errors shown, then retry `pnpm dev`

## Production Build

### Build
```bash
pnpm build
```

### Run Production
```bash
pnpm start
```

### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
```

## Verification Checklist

- [ ] Dependencies installed successfully
- [ ] `.env.local` created with valid API keys
- [ ] Dev server starts without errors
- [ ] Can access http://localhost:3000
- [ ] Can submit audio URL
- [ ] Transcription completes and shows transcript
- [ ] Analysis runs and shows streaming progress
- [ ] Results display as markdown table
- [ ] All progress indicators work (🧠, 📝, ✓)

## Sample Audio URL for Testing

Use any podcast audio URL with Chinese content, for example:
- Xiaoyuzhou podcasts
- Online mp3 files
- Your own hosted audio files

The transcription service supports:
- mp3
- m4a
- wav
- Other common audio formats

## Next Steps

Once everything works:
1. Customize the analysis prompt for your use case
2. Adjust UI styling if needed
3. Add custom features
4. Deploy to production

## Getting Help

If you encounter issues:
1. Check browser console for errors
2. Check terminal output for server errors
3. Verify API credentials
4. Review the API documentation:
   - [Fire Mountain Docs](https://www.volcengine.com/docs/6561/80818)
   - [OpenAI Responses API](https://platform.openai.com/docs/api-reference/responses)

## Performance Tips

- Transcription: 1-5 minutes depending on audio length
- Analysis: 30 seconds - 2 minutes with high reasoning mode
- Results: Instant display after streaming completes

---

**Ready to go!** 🚀

Start the dev server and open http://localhost:3000 to begin!
