import { NextRequest, NextResponse } from 'next/server';
import { getSftp } from '@/lib/sftp';
import Busboy from 'busboy';
import { Readable } from 'stream';

// App Router handles streaming by default with request.body

export async function POST(request: NextRequest) {
    try {
        const contentType = request.headers.get('content-type');
        if (!contentType || !contentType.includes('multipart/form-data')) {
            return NextResponse.json({ error: 'Content-Type must be multipart/form-data' }, { status: 400 });
        }

        const sftp = await getSftp();
        const busboy = Busboy({
            headers: { 'content-type': contentType },
            limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
        });

        let targetPath = '';
        let filePath = '';
        let uploadError: string | null = null;
        let limitExceeded = false;

        return await new Promise<NextResponse>((resolve) => {
            busboy.on('field', (name, value) => {
                if (name === 'path') targetPath = value;
            });

            busboy.on('file', (name, file, info) => {
                const { filename } = info;
                if (!targetPath) {
                    uploadError = 'Path field must come before file field';
                    file.resume();
                    return;
                }

                const fullPath = `${targetPath.endsWith('/') ? targetPath : targetPath + '/'}${filename}`;
                filePath = fullPath;
                const outStream = sftp.createWriteStream(fullPath);

                file.pipe(outStream);

                outStream.on('error', (err: Error) => {
                    uploadError = err.message;
                    file.resume();
                });

                file.on('limit', () => {
                    limitExceeded = true;
                    outStream.destroy();
                    uploadError = 'File size limit exceeded (100MB)';
                });
            });

            busboy.on('finish', () => {
                if (limitExceeded) {
                    resolve(NextResponse.json({ error: 'File too large' }, { status: 413 }));
                } else if (uploadError) {
                    resolve(NextResponse.json({ error: uploadError }, { status: 500 }));
                } else {
                    resolve(NextResponse.json({
                        message: 'File uploaded successfully',
                        filePath
                    }, { status: 201 }));
                }
            });

            busboy.on('error', (err: any) => {
                resolve(NextResponse.json({ error: err.message }, { status: 500 }));
            });

            // Convert Web ReadableStream to Node.js Readable for Busboy
            if (request.body) {
                Readable.fromWeb(request.body as any).pipe(busboy);
            } else {
                resolve(NextResponse.json({ error: 'Empty body' }, { status: 400 }));
            }
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Failed to upload file' }, { status: 500 });
    }
}
