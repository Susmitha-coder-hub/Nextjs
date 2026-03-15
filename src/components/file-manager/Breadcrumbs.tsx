"use client";

import React from 'react';
import { useSFTP } from '@/context/SFTPContext';
import { ChevronRight, Home } from 'lucide-react';

export const Breadcrumbs: React.FC = () => {
    const { currentPath, setCurrentPath } = useSFTP();

    const parts = currentPath.split('/').filter(Boolean);
    const breadcrumbs = [
        { name: 'Root', path: '/' },
        ...parts.map((part, index) => ({
            name: part,
            path: '/' + parts.slice(0, index + 1).join('/')
        }))
    ];

    return (
        <div className="flex items-center gap-2 h-14 px-6 border-b border-slate-200 bg-white" data-test-id="breadcrumbs">
            <div
                className="text-slate-500 hover:text-blue-600 cursor-pointer p-1 rounded-md hover:bg-slate-100 transition-colors"
                onClick={() => setCurrentPath('/')}
            >
                <Home className="w-4 h-4" />
            </div>

            {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={crumb.path}>
                    <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                    <div
                        className={`text-sm cursor-pointer px-2 py-1 rounded-md transition-colors ${index === breadcrumbs.length - 1
                                ? "font-semibold text-slate-900 cursor-default"
                                : "text-slate-600 hover:text-blue-600 hover:bg-slate-100"
                            }`}
                        onClick={() => index !== breadcrumbs.length - 1 && setCurrentPath(crumb.path)}
                    >
                        {crumb.name}
                    </div>
                </React.Fragment>
            ))}
        </div>
    );
};
