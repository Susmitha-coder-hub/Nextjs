"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface FileItem {
    name: string;
    type: 'd' | '-' | 'l';
    size: number;
    modifyTime: number;
    rights: {
        user: string;
        group: string;
        other: string;
    };
}

interface SFTPContextType {
    currentPath: string;
    setCurrentPath: (path: string) => void;
    files: FileItem[];
    loading: boolean;
    error: string | null;
    refreshFiles: () => Promise<void>;
    previewFile: FileItem | null;
    setPreviewFile: (file: FileItem | null) => void;
    uploadProgress: number | null;
    setUploadProgress: (progress: number | null) => void;
}

const SFTPContext = createContext<SFTPContextType | undefined>(undefined);

export const SFTPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentPath, setCurrentPath] = useState('/upload');
    const [files, setFiles] = useState<FileItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
    const [uploadProgress, setUploadProgress] = useState<number | null>(null);

    const refreshFiles = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/sftp/list?path=${encodeURIComponent(currentPath)}`);
            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to list files');
            }
            const data = await res.json();
            setFiles(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [currentPath]);

    useEffect(() => {
        refreshFiles();
    }, [refreshFiles]);

    return (
        <SFTPContext.Provider value={{
            currentPath,
            setCurrentPath,
            files,
            loading,
            error,
            refreshFiles,
            previewFile,
            setPreviewFile,
            uploadProgress,
            setUploadProgress,
        }}>
            {children}
        </SFTPContext.Provider>
    );
};

export const useSFTP = () => {
    const context = useContext(SFTPContext);
    if (!context) throw new Error('useSFTP must be used within SFTPProvider');
    return context;
};
