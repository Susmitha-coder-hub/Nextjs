"use client";

import React from 'react';
import { useSFTP } from '@/context/SFTPContext';
import {
    X,
    FileText,
    Image as ImageIcon,
    File as FileIcon,
    Download,
    Info,
    Calendar,
    Layers,
    Shield
} from 'lucide-react';
import { formatBytes, formatDate } from '@/lib/utils-ui';

export const PreviewPanel: React.FC = () => {
    const { previewFile, setPreviewFile, currentPath } = useSFTP();
    const [content, setContent] = React.useState<string | null>(null);
    const [loading, setLoading] = React.useState(false);

    const isImage = previewFile?.name.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);
    const isText = previewFile?.name.match(/\.(txt|md|js|ts|json|html|css|py|sh)$/i);

    React.useEffect(() => {
        if (previewFile && isText) {
            setLoading(true);
            const path = currentPath + (currentPath.endsWith('/') ? '' : '/') + previewFile.name;
            fetch(`/api/sftp/download?path=${encodeURIComponent(path)}`)
                .then(res => res.text())
                .then(text => {
                    setContent(text);
                    setLoading(false);
                })
                .catch(() => {
                    setContent('Failed to load preview.');
                    setLoading(false);
                });
        } else {
            setContent(null);
        }
    }, [previewFile, currentPath, isText]);

    if (!previewFile) return null;

    const downloadUrl = `/api/sftp/download?path=${encodeURIComponent(currentPath + (currentPath.endsWith('/') ? '' : '/') + previewFile.name)}`;

    return (
        <div
            className="w-[400px] border-l border-slate-200 bg-white flex flex-col shadow-xl animate-in slide-in-from-right duration-300"
            data-test-id="preview-panel"
        >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-500" />
                    File Preview
                </h3>
                <button
                    onClick={() => setPreviewFile(null)}
                    className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors text-slate-400 hover:text-slate-600"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Preview Content */}
                <div className="aspect-video bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden border border-slate-200 shadow-inner group">
                    {isImage ? (
                        <img
                            src={downloadUrl}
                            alt={previewFile.name}
                            className="max-w-full max-h-full object-contain"
                            data-test-id="preview-image"
                        />
                    ) : isText ? (
                        loading ? (
                            <div className="flex flex-col items-center gap-2 text-slate-400">
                                <Layers className="w-6 h-6 animate-pulse" />
                                <span className="text-xs">Loading text...</span>
                            </div>
                        ) : (
                            <pre
                                className="w-full h-full p-4 overflow-auto text-[11px] font-mono text-slate-600 bg-slate-50 scrollbar-hide"
                                data-test-id="preview-text"
                            >
                                {content}
                            </pre>
                        )
                    ) : (
                        <div
                            className="flex flex-col items-center gap-3 text-slate-300 pointer-events-none"
                            data-test-id="preview-unsupported"
                        >
                            <FileIcon className="w-12 h-12" />
                            <span className="text-sm font-medium">No preview available</span>
                        </div>
                    )}
                </div>

                {/* File Details */}
                <div className="space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                            {isImage ? <ImageIcon className="w-6 h-6" /> : isText ? <FileText className="w-6 h-6" /> : <FileIcon className="w-6 h-6" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="text-lg font-bold text-slate-900 truncate" title={previewFile.name}>
                                {previewFile.name}
                            </h4>
                            <p className="text-sm text-slate-500 font-medium">{formatBytes(previewFile.size)}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 py-6 border-y border-slate-100">
                        <div className="flex items-center gap-3 text-sm">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-500 w-24">Modified:</span>
                            <span className="text-slate-700 font-medium truncate">{formatDate(previewFile.modifyTime)}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <Shield className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-500 w-24">Permissions:</span>
                            <code className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600 font-mono">
                                {previewFile.rights.user}{previewFile.rights.group}{previewFile.rights.other}
                            </code>
                        </div>
                    </div>

                    <a
                        href={downloadUrl}
                        className="flex items-center justify-center gap-2 w-full py-3 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-95"
                    >
                        <Download className="w-4 h-4" />
                        Download File
                    </a>
                </div>
            </div>
        </div>
    );
};
