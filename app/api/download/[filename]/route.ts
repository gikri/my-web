import { NextRequest, NextResponse } from 'next/server';
import { constants, open } from 'fs/promises';
import { Readable } from 'node:stream';
import { join } from 'path';
import { isSharedFile } from '@/app/share/share';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  if (!isSharedFile(filename)) return new NextResponse(null, { status: 404 });

  try {
    const file = await open(join(process.cwd(), 'uploads', filename),
      constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      const stats = await file.stat();
      if (!stats.isFile()) {
        await file.close();
        return new NextResponse(null, { status: 404 });
      }
      const encoded = encodeURIComponent(filename.slice(37)).replace(/['()*]/g, c =>
        '%' + c.charCodeAt(0).toString(16).toUpperCase());
      const stream = Readable.toWeb(file.createReadStream()) as ReadableStream<Uint8Array>;
      return new NextResponse(stream, {
        headers: {
          'Content-Length': String(stats.size),
          'Content-Disposition': `attachment; filename="${encoded}"; filename*=UTF-8''${encoded}`,
          'Content-Type': 'application/octet-stream',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'private, no-store',
        },
      });
    } catch (error) {
      await file.close();
      throw error;
    }
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT' || code === 'ELOOP') return new NextResponse(null, { status: 404 });
    console.error('File download error:', error);
    return new NextResponse(null, { status: 500 });
  }
}
