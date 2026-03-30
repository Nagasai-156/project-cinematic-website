"use client";

import { useState, useCallback, useRef } from "react";
import { useStudioStore, API_URL } from "../lib/store";

export function UploadStep() {
  const { setUploadResult, setUploadProgress, uploadProgress } = useStudioStore();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith("video/")) {
      setError("Please upload a video file (MP4, MOV, WebM, etc.)");
      return;
    }

    if (file.size > 500 * 1024 * 1024) {
      setError("Video file must be under 500MB");
      return;
    }

    setError(null);
    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("video", file);

    try {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 50));
        }
      });

      const result = await new Promise<any>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText));
          } else {
            try {
              const err = JSON.parse(xhr.responseText);
              reject(new Error(err.error || "Upload failed"));
            } catch {
              reject(new Error("Upload failed"));
            }
          }
        };
        xhr.onerror = () => reject(new Error("Network error"));
        xhr.open("POST", `${API_URL}/api/upload/video`);
        xhr.send(formData);
      });

      setUploadProgress(100);
      setUploadResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }, [setUploadResult, setUploadProgress]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }, [handleUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragging(false);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      {/* Hero */}
      <div className="text-center mb-12 max-w-3xl">
        <div className="inline-block mb-6 px-4 py-1.5 rounded-full border border-[var(--border)] text-xs text-[var(--text-muted)] tracking-wider uppercase">
          Cinematic Website Builder
        </div>
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-[1.1] tracking-tight">
          <span className="gradient-text">Upload your vision.</span>
          <br />
          <span className="text-white/90">We build the experience.</span>
        </h1>
        <p className="text-lg text-[var(--text-muted)] max-w-xl mx-auto">
          Upload a cinematic video — we extract the frames and turn it into a
          scroll-driven immersive website with WebGL effects.
        </p>
      </div>

      {/* Upload zone */}
      <div
        className={`w-full max-w-2xl rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer ${
          dragging
            ? "border-[var(--accent)] bg-[var(--accent)]/5 scale-[1.02]"
            : uploading
            ? "border-[var(--accent)]/30 bg-[var(--surface-light)]"
            : "border-[var(--border)] hover:border-[var(--accent)]/40 bg-[var(--surface-light)]"
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleUpload(file);
          }}
        />

        <div className="flex flex-col items-center justify-center py-16 px-6">
          {uploading ? (
            <>
              <div className="w-16 h-16 mb-6 rounded-full border-4 border-[var(--accent)]/20 border-t-[var(--accent)] animate-spin" />
              <p className="text-white font-medium mb-2">
                {uploadProgress < 50 ? "Uploading video..." : "Extracting frames..."}
              </p>
              <div className="w-64 h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-2">{uploadProgress}%</p>
            </>
          ) : (
            <>
              <div className="w-16 h-16 mb-6 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--accent)]">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <p className="text-white font-medium mb-1">
                Drop a video file here or click to browse
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                MP4, MOV, WebM — up to 500MB
              </p>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* How it works */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-6 max-w-4xl w-full">
        {[
          { step: "01", title: "Upload Video", desc: "Your cinematic video file" },
          { step: "02", title: "Extract Frames", desc: "400+ frames for scroll playback" },
          { step: "03", title: "Describe Site", desc: "AI designs your unique website" },
          { step: "04", title: "Deploy", desc: "Get a live URL or download ZIP" },
        ].map((item) => (
          <div key={item.step} className="text-center">
            <div className="text-2xl font-bold text-[var(--accent)]/50 mb-2">{item.step}</div>
            <div className="text-sm font-medium text-white mb-1">{item.title}</div>
            <div className="text-xs text-[var(--text-muted)]">{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
