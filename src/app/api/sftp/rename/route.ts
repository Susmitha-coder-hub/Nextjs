import { NextRequest, NextResponse } from 'next/server';
import { getSftp } from '@/lib/sftp';

export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json();
        const { fromPath, toPath } = body;

        if (!fromPath || !toPath) {
            return NextResponse.json({ error: 'fromPath and toPath are required' }, { status: 400 });
        }

        const sftp = await getSftp();

        return await new Promise<NextResponse>((resolve) => {
            sftp.rename(fromPath, toPath, (err: any) => {
                if (err) {
                    resolve(NextResponse.json({ error: err.message }, { status: 500 }));
                } else {
                    resolve(NextResponse.json({
                        message: 'Resource renamed successfully',
                        fromPath,
                        toPath
                    }));
                }
            });
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Failed to rename resource' }, { status: 500 });
    }
}
