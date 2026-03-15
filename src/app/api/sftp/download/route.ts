import { NextRequest, NextResponse } from 'next/server';
import { getSftp } from '@/lib/sftp';
import { Readable } from 'stream';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path');

    if (!path) {
        return NextResponse.json({ error: 'Path is required' }, { status: 400 });
    }

    const filename = path.split('/').pop() || 'download';

    try {
        const sftp = await getSftp();

        // Get file stats for Content-Length
        const stats: any = await new Promise((resolve, reject) => {
            sftp.stat(path, (err, stats) => {
                if (err) reject(err);
                else resolve(stats);
            });
        });

        if (!stats.isFile()) {
            return NextResponse.json({ error: 'Not a file' }, { status: 400 });
        }

        const nodeStream = sftp.createReadStream(path);

        // Monitor for client disconnect to clean up resources
        request.signal.addEventListener('abort', () => {
            console.log(`Download aborted for: ${path}`);
            nodeStream.destroy();
        });

        nodeStream.on('error', (err: any) => {
            console.error(`SFTP Read Stream Error: ${err.message}`);
            nodeStream.destroy();
        });

        nodeStream.on('close', () => {
            console.log(`SFTP stream closed for: ${path}`);
        });

        // Convert Node.js Readable stream to Web ReadableStream for Next.js
        const webStream = Readable.toWeb(nodeStream);

        return new Response(webStream as any, {
            status: 200,
            headers: {
                'Content-Type': 'application/octet-stream',
                'Content-Disposition': `attachment; filename="${filename}"`,
                'Content-Length': stats.size.toString(),
            },
        });
    } catch (error: any) {
        if (error.message.includes('No such file')) {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }
        return NextResponse.json({ error: error.message || 'Failed to download file' }, { status: 500 });
    }
}
