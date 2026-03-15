"use client";

import React from 'react';
import { useSFTP } from '@/context/SFTPContext';
import { Loader2, UploadCloud } from 'lucide-react';

export const ProgressBar: React.FC = () => {
    const { uploadProgress } = useSFTP();

    if (uploadProgress === null) return null;

    return (
        <div
            className="fixed bottom-8 right-8 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 animate-in slide-in-from-bottom duration-300 z-50"
            data-test-id="upload-progress-bar"
        >
            <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                    <UploadCloud className="w-5 h-5" />
                </div>
                <div className="flex-1">
                    <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">Uploading File</p>
                    <p className="text-[11px] text-slate-500 font-medium">Please wait while we transfer your file...</p>
                </div>
                <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
            </div>

            <div className="relative h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-300 ease-out rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                    style={{ width: `${uploadProgress}%` }}
                />
            </div>

            <div className="flex justify-between mt-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <span>{uploadProgress}% Complete</span>
                <span>Streaming...</span>
            </div>
        </div>
    );
};
