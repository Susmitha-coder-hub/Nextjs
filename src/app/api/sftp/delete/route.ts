import { NextRequest, NextResponse } from 'next/server';
import { getSftp } from '@/lib/sftp';

export async function DELETE(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path');

    if (!path) {
        return NextResponse.json({ error: 'Path is required' }, { status: 400 });
    }

    try {
        const sftp = await getSftp();

        return await new Promise<NextResponse>((resolve) => {
            // First try to unlink (file)
            sftp.unlink(path, (err: any) => {
                if (err) {
                    // If fail, try to rmdir (directory)
                    sftp.rmdir(path, (err2: any) => {
                        if (err2) {
                            resolve(NextResponse.json({ error: 'Failed to delete resource' }, { status: 500 }));
                        } else {
                            resolve(NextResponse.json({ message: 'Resource deleted successfully', path }));
                        }
                    });
                } else {
                    resolve(NextResponse.json({ message: 'Resource deleted successfully', path }));
                }
            });
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Failed to delete resource' }, { status: 500 });
    }
}
