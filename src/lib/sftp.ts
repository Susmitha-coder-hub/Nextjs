import { Client, SFTPWrapper } from 'ssh2';

interface SFTPConfig {
    host: string;
    port: number;
    username: string;
    password?: string;
}

class SFTPConnectionManager {
    private client: Client | null = null;
    private sftp: SFTPWrapper | null = null;
    private isConnecting: boolean = false;

    private getConfig(): SFTPConfig {
        return {
            host: process.env.SFTP_HOST || 'localhost',
            port: parseInt(process.env.SFTP_PORT || '22'),
            username: process.env.SFTP_USER || 'testuser',
            password: process.env.SFTP_PASSWORD || 'testpass',
        };
    }

    async connect(): Promise<SFTPWrapper> {
        if (this.sftp) return this.sftp;
        if (this.isConnecting) {
            return new Promise((resolve, reject) => {
                const check = setInterval(() => {
                    if (this.sftp) {
                        clearInterval(check);
                        resolve(this.sftp);
                    }
                }, 100);
            });
        }

        this.isConnecting = true;
        const config = this.getConfig();

        return new Promise((resolve, reject) => {
            const conn = new Client();

            conn.on('ready', () => {
                conn.sftp((err: any, sftp: SFTPWrapper) => {
                    if (err) {
                        this.isConnecting = false;
                        reject(err);
                        return;
                    }
                    this.client = conn;
                    this.sftp = sftp;
                    this.isConnecting = false;
                    resolve(sftp);
                });
            }).on('error', (err: any) => {
                this.isConnecting = false;
                reject(err);
            }).on('end', () => {
                this.sftp = null;
                this.client = null;
            }).connect(config);
        });
    }

    async disconnect() {
        if (this.client) {
            this.client.end();
            this.client = null;
            this.sftp = null;
        }
    }
}

// Global singleton for Next.js to persist during HMR in dev
const globalForSftp = global as unknown as { sftpManager: SFTPConnectionManager };
export const sftpManager = globalForSftp.sftpManager || new SFTPConnectionManager();
if (process.env.NODE_ENV !== 'production') globalForSftp.sftpManager = sftpManager;

export async function getSftp(): Promise<SFTPWrapper> {
    return await sftpManager.connect();
}
