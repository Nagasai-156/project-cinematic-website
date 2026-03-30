"use client";

import { useState } from "react";
import { useStudioStore, API_URL } from "../lib/store";

export function PreviewStep() {
  const { document, framesDir, siteUrl, reset, deployUrl, isDeploying } = useStudioStore();
  const [activeTab, setActiveTab] = useState<"preview" | "json">("preview");

  // Build the full preview URL from the API server
  const previewUrl = siteUrl ? `${API_URL}${siteUrl}` : null;

  const handleDownload = async () => {
    if (!document || !framesDir) return;

    try {
      const response = await fetch(`${API_URL}/api/export`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ document, framesDir }),
      });

      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = window.document.createElement("a");
      a.href = url;
      a.download = `${document.meta.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  if (!document) return null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center gap-4">
          <button
            onClick={reset}
            className="text-sm text-[var(--text-muted)] hover:text-white transition-colors"
          >
            ← New Project
          </button>
          <div className="h-4 w-px bg-[var(--border)]" />
          <h2 className="text-sm font-medium">{document.meta.title}</h2>
          <span className="text-xs px-2 py-0.5 rounded bg-[var(--accent)]/10 text-[var(--accent)]">
            {document.sections.length} sections
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-[var(--surface-light)] text-[var(--text-muted)]">
            {document.frameLayer.totalFrames} frames
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Tab switcher */}
          <div className="flex rounded-lg border border-[var(--border)] mr-3">
            <button
              onClick={() => setActiveTab("preview")}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === "preview"
                  ? "bg-[var(--surface-light)] text-white"
                  : "text-[var(--text-muted)] hover:text-white"
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setActiveTab("json")}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === "json"
                  ? "bg-[var(--surface-light)] text-white"
                  : "text-[var(--text-muted)] hover:text-white"
              }`}
            >
              JSON
            </button>
          </div>

          {/* Open in new tab */}
          {previewUrl && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-sm rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-white hover:border-white/20 transition-all"
            >
              Open in Tab
            </a>
          )}

          <button
            onClick={handleDownload}
            className="px-4 py-2 text-sm rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-white hover:border-white/20 transition-all"
          >
            Download ZIP
          </button>
          <button
            onClick={() => {
              alert("Deploy coming soon! Use Download ZIP for now.");
            }}
            disabled={isDeploying}
            className="px-4 py-2 text-sm rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium transition-all disabled:opacity-50"
          >
            {isDeploying ? "Deploying..." : deployUrl ? "Deployed" : "Deploy"}
          </button>
        </div>
      </div>

      {deployUrl && (
        <div className="px-6 py-2 bg-green-500/10 border-b border-green-500/20 flex items-center gap-2">
          <span className="text-green-400 text-sm">Live at:</span>
          <a
            href={deployUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-green-300 text-sm underline hover:text-green-200"
          >
            {deployUrl}
          </a>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 bg-black">
        {activeTab === "preview" ? (
          previewUrl ? (
            <iframe
              title="Live Preview"
              src={previewUrl}
              className="w-full border-0"
              style={{ height: "calc(100vh - 56px)" }}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-[var(--text-muted)]">
              Preview not available — try Download ZIP
            </div>
          )
        ) : (
          <div className="p-6 overflow-auto" style={{ maxHeight: "calc(100vh - 56px)" }}>
            <pre className="text-xs text-[var(--text-muted)] font-mono whitespace-pre-wrap">
              {JSON.stringify(document, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
