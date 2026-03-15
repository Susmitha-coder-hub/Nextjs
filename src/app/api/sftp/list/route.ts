import { NextRequest, NextResponse } from 'next/server';
import { getSftp } from '@/lib/sftp';
import { getPermissions, getType } from '@/lib/utils';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path');

    if (!path) {
        return NextResponse.json({ error: 'Path is required' }, { status: 400 });
    }

    try {
        const sftp = await getSftp();

        return await new Promise<NextResponse>((resolve) => {
            sftp.readdir(path, (err: any, list: any[]) => {
                if (err) {
                    if (err.message.includes('No such file')) {
                        resolve(NextResponse.json({ error: 'Directory not found' }, { status: 404 }));
                    } else if (err.message.includes('Permission denied')) {
                        resolve(NextResponse.json({ error: 'Permission denied' }, { status: 403 }));
                    } else {
                        resolve(NextResponse.json({ error: err.message }, { status: 500 }));
                    }
                    return;
                }

                const formattedList = list.map((item) => ({
                    name: item.filename,
                    type: getType(item.attrs.mode),
                    size: item.attrs.size,
                    modifyTime: item.attrs.mtime * 1000,
                    rights: getPermissions(item.attrs.mode),
                }));

                resolve(NextResponse.json(formattedList));
            });
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Failed to connect to SFTP' }, { status: 500 });
    }
}
