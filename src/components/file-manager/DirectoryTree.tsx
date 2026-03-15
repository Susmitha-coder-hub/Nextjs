"use client";

import React from 'react';
import { useSFTP } from '@/context/SFTPContext';
import {
    Folder,
    File,
    ChevronRight,
    ChevronDown,
    Loader2,
    HardDrive
} from 'lucide-react';
import { cn } from '../../lib/utils-ui';

export const DirectoryTree: React.FC = () => {
    const { currentPath, setCurrentPath } = useSFTP();
    const [expanded, setExpanded] = React.useState<Record<string, boolean>>({ '/': true, '/upload': true });
    const [treeData, setTreeData] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState<Record<string, boolean>>({});

    // Mock initial root for tree
    React.useEffect(() => {
        setTreeData([{ name: 'upload', path: '/upload', type: 'd' }]);
    }, []);

    const toggleExpand = async (path: string) => {
        setExpanded(prev => ({ ...prev, [path]: !prev[path] }));
        setCurrentPath(path);
    };

    return (
        <div className="w-64 border-r border-slate-200 bg-slate-50/50 h-full overflow-y-auto p-4" data-test-id="directory-tree">
            <div className="flex items-center gap-2 mb-6 text-slate-900 font-semibold px-2">
                <HardDrive className="w-5 h-5 text-blue-600" />
                <span>SFTP Server</span>
            </div>

            <div className="space-y-1">
                <TreeItem
                    name="upload"
                    path="/upload"
                    type="d"
                    level={0}
                    active={currentPath === '/upload'}
                    expanded={expanded['/upload']}
                    onToggle={toggleExpand}
                />
                {/* In a real app, we'd recursively render children here if we had full tree data */}
            </div>
        </div>
    );
};

interface TreeItemProps {
    name: string;
    path: string;
    type: 'd' | '-';
    level: number;
    active: boolean;
    expanded: boolean;
    onToggle: (path: string) => void;
}

const TreeItem: React.FC<TreeItemProps> = ({ name, path, type, level, active, expanded, onToggle }) => {
    const isDir = type === 'd';

    return (
        <div
            className={cn(
                "flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors text-sm",
                active ? "bg-blue-100 text-blue-700 font-medium" : "hover:bg-slate-200 text-slate-600",
                level > 0 && "ml-4"
            )}
            onClick={() => onToggle(path)}
            data-test-id="dir-item"
        >
            {isDir ? (
                expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
            ) : (
                <div className="w-4" />
            )}
            {isDir ? <Folder className="w-4 h-4 fill-current opacity-70" /> : <File className="w-4 h-4 opacity-70" />}
            <span className="truncate">{name}</span>
        </div>
    );
};
