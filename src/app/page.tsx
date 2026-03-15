"use client";

import { DirectoryTree } from "@/components/file-manager/DirectoryTree";
import { Breadcrumbs } from "@/components/file-manager/Breadcrumbs";
import { FileListView } from "@/components/file-manager/FileListView";
import { PreviewPanel } from "@/components/file-manager/PreviewPanel";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Shield } from "lucide-react";

export default function Home() {
  return (
    <main className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <DirectoryTree />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-600 rounded-lg shadow-lg shadow-blue-100">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Nova<span className="text-blue-600">SFTP</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Connected to SFTP</span>
          </div>
        </header>

        <Breadcrumbs />

        <div className="flex-1 flex min-h-0 bg-white">
          <FileListView />
          <PreviewPanel />
        </div>
      </div>

      {/* Overlays */}
      <ProgressBar />
    </main>
  );
}
