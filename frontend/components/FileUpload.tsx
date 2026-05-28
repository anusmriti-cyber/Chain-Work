"use client";

import { useState, useCallback, useRef } from "react";
import { useIPFS } from "@/hooks/useIPFS";

interface FileUploadProps {
  onUploaded: (cid: string) => void;
  accept?: string;
  label?: string;
}

export default function FileUpload({ onUploaded, accept, label = "Upload File" }: FileUploadProps) {
  const { upload, isUploading, progress, error } = useIPFS();
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [cid, setCid] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setFileName(file.name);
      setCid(null);
      try {
        const hash = await upload(file);
        setCid(hash);
        onUploaded(hash);
      } catch {
        // Error handled in hook
      }
    },
    [upload, onUploaded]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const onDragLeave = () => setDragOver(false);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>

      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
        className={`
          relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center
          transition-all duration-300
          ${dragOver
            ? "border-brand-400 bg-brand-50 dark:bg-brand-950/20 scale-[1.01]"
            : "border-slate-300 dark:border-slate-600 bg-slate-50/50 dark:bg-surface-dark-secondary/50 hover:border-brand-300 dark:hover:border-brand-700"
          }
          ${isUploading ? "pointer-events-none opacity-70" : ""}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={onChange}
          className="hidden"
        />

        {isUploading ? (
          <div className="space-y-3">
            <div className="w-10 h-10 mx-auto rounded-full border-3 border-brand-200 border-t-brand-500 animate-spin" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Uploading to IPFS...
            </p>
            <div className="w-48 h-2 mx-auto bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-500 to-purple-500 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : cid ? (
          <div className="space-y-2">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <svg className="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              Uploaded successfully!
            </p>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 break-all">
              {fileName}
            </p>
            <p className="text-xs font-mono text-brand-500 dark:text-brand-400 break-all">
              ipfs://{cid}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 dark:bg-surface-dark-tertiary flex items-center justify-center">
              <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Drag and drop your file here
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                or click to browse
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-500 dark:text-red-400 flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
