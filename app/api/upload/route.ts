import { NextRequest, NextResponse } from 'next/server'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { NodeHttpHandler } from '@smithy/node-http-handler'

// Configure R2 client with proper settings for Cloudflare
const R2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
  // CRITICAL: forcePathStyle is required for R2 to work properly
  forcePathStyle: true,
  // Increase timeout for large file uploads (5 minutes)
  requestHandler: new NodeHttpHandler({
    connectionTimeout: 300000,
    requestTimeout: 300000,
  }),
})

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    const allowedExtensions = ['.mp3', '.wav', '.m4a', '.ogg', '.flac', '.aac']
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase()

    if (!allowedExtensions.includes(fileExtension)) {
      return NextResponse.json({
        error: 'Invalid file type. Supported: MP3, WAV, M4A, OGG, FLAC, AAC'
      }, { status: 400 })
    }

    // Validate file size (max 1GB)
    const maxSize = 1024 * 1024 * 1024 // 1GB
    if (file.size > maxSize) {
      return NextResponse.json({
        error: 'File size exceeds 1GB limit'
      }, { status: 400 })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomStr = Math.random().toString(36).substring(2, 15)
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const key = `audio/${timestamp}_${randomStr}_${sanitizedFileName}`

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Upload to R2
    await R2.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME!,
        Key: key,
        Body: buffer,
        ContentType: file.type || 'audio/mpeg',
        ContentLength: buffer.length,
      })
    )

    // Construct public URL
    const publicUrl = `${process.env.R2_PUBLIC_URL}/${key}`

    console.log(`✓ Uploaded: ${file.name} (${(buffer.length / 1024 / 1024).toFixed(2)} MB) → ${publicUrl}`)

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: file.name,
      fileSize: file.size,
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      {
        error: 'Upload failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
