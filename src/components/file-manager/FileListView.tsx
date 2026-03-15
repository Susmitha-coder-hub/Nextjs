"use client";

import React from 'react';
import { useSFTP } from '@/context/SFTPContext';
import {
    Folder,
    File,
    Download,
    Trash2,
    Eye,
    MoreVertical,
    Search,
    Upload,
    RefreshCw
} from 'lucide-react';
import { cn, formatBytes, formatDate } from '@/lib/utils-ui';

export const FileListView: React.FC = () => {
    const {
        files,
        loading,
        setCurrentPath,
        refreshFiles,
        setPreviewFile,
        setUploadProgress,
        currentPath
    } = useSFTP();
    const [searchQuery, setSearchQuery] = React.useState('');
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const filteredFiles = files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const handleDownload = (file: any) => {
        window.location.href = `/api/sftp/download?path=${encodeURIComponent(currentPath + (currentPath.endsWith('/') ? '' : '/') + file.name)}`;
    };

    const handleDelete = async (file: any) => {
        if (!confirm(`Are you sure you want to delete ${file.name}?`)) return;
        try {
            const path = currentPath + (currentPath.endsWith('/') ? '' : '/') + file.name;
            const res = await fetch(`/api/sftp/delete?path=${encodeURIComponent(path)}`, { method: 'DELETE' });
            if (res.ok) refreshFiles();
            else alert('Failed to delete');
        } catch (err) {
            alert('Delete error');
        }
    };

    const handleUpload = () => {
        const file = fileInputRef.current?.files?.[0];
        if (!file) return;

        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('file', file);
        formData.append('path', currentPath);

        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
                const progress = Math.round((e.loaded / e.total) * 100);
                setUploadProgress(progress);
            }
        };

        xhr.onload = () => {
            setUploadProgress(null);
            if (xhr.status === 201) {
                refreshFiles();
                if (fileInputRef.current) fileInputRef.current.value = '';
            } else {
                alert('Upload failed: ' + xhr.responseText);
            }
        };

        xhr.onerror = () => {
            setUploadProgress(null);
            alert('Upload error');
        };

        xhr.open('POST', '/api/sftp/upload');
        xhr.send(formData);
    };

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center bg-white" data-test-id="file-list-view">
                <div className="flex flex-col items-center gap-3">
                    <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                    <p className="text-slate-500 font-medium">Fetching contents...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col bg-white overflow-hidden" data-test-id="file-list-view">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search files..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="flex items-center gap-2">
                    <input
                        type="file"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleUpload}
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200"
                    >
                        <Upload className="w-4 h-4" />
                        Upload File
                    </button>
                    <button
                        onClick={refreshFiles}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Grid Header */}
            <div className="grid grid-cols-[1fr_120px_180px_100px] gap-4 px-6 py-3 bg-slate-50/50 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <div>Name</div>
                <div>Size</div>
                <div>Modified</div>
                <div className="text-right">Actions</div>
            </div>

            {/* File List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 pb-20">
                {filteredFiles.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                        <Folder className="w-12 h-12 mb-4 opacity-20" />
                        <p className="text-sm">Empty directory</p>
                    </div>
                ) : (
                    filteredFiles.map((file) => (
                        <div
                            key={file.name}
                            className="grid grid-cols-[1fr_120px_180px_100px] gap-4 px-6 py-4 hover:bg-blue-50/30 transition-colors group items-center"
                            data-test-id={file.type === 'd' ? 'dir-item' : 'file-item'}
                        >
                            <div
                                className="flex items-center gap-3 cursor-pointer overflow-hidden"
                                onClick={() => file.type === 'd' ? setCurrentPath(currentPath + (currentPath.endsWith('/') ? '' : '/') + file.name) : setPreviewFile(file)}
                            >
                                {file.type === 'd' ? (
                                    <Folder className="w-5 h-5 text-blue-500 fill-blue-50" />
                                ) : (
                                    <File className="w-5 h-5 text-slate-400" />
                                )}
                                <span className="text-sm text-slate-700 font-medium truncate group-hover:text-blue-600 transition-colors">
                                    {file.name}
                                </span>
                            </div>

                            <div className="text-sm text-slate-400">
                                {file.type === 'd' ? '--' : formatBytes(file.size)}
                            </div>

                            <div className="text-sm text-slate-400">
                                {formatDate(file.modifyTime)}
                            </div>

                            <div className="flex items-center justify-end gap-1">
                                {file.type !== 'd' && (
                                    <>
                                        <button
                                            onClick={() => setPreviewFile(file)}
                                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-white rounded-md transition-all shadow-sm shadow-transparent hover:shadow-slate-200"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDownload(file)}
                                            className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-white rounded-md transition-all shadow-sm shadow-transparent hover:shadow-slate-200"
                                        >
                                            <Download className="w-4 h-4" />
                                        </button>
                                    </>
                                )}
                                <button
                                    onClick={() => handleDelete(file)}
                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-white rounded-md transition-all shadow-sm shadow-transparent hover:shadow-slate-200"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
