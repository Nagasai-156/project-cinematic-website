"use client";

import { useStudioStore } from "../lib/store";

export function ChooseFlow() {
  const { goToStep } = useStudioStore();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      {/* Hero */}
      <div className="text-center mb-16 max-w-3xl">
        <div className="inline-block mb-6 px-4 py-1.5 rounded-full border border-[var(--border)] text-xs text-[var(--text-muted)] tracking-wider uppercase">
          Cinematic Website Builder
        </div>
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-[1.1] tracking-tight">
          <span className="gradient-text">Build cinematic websites</span>
          <br />
          <span className="text-white/90">in minutes, not months.</span>
        </h1>
        <p className="text-lg text-[var(--text-muted)] max-w-xl mx-auto">
          AI generates stunning 3D scroll-driven websites — complete with cinematic
          video backgrounds, WebGL effects, and unique designs.
        </p>
      </div>

      {/* Two paths */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl w-full">
        {/* Option A: Full AI */}
        <button
          onClick={() => goToStep("prompt-only")}
          className="group relative flex flex-col items-center p-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-light)] hover:border-[var(--accent)]/50 transition-all duration-300 text-left hover:scale-[1.02]"
        >
          <div className="absolute top-4 right-4 px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--accent)] text-black">
            RECOMMENDED
          </div>
          <div className="w-16 h-16 mb-5 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center group-hover:bg-[var(--accent)]/20 transition-colors">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--accent)]">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-2 text-white">Generate from Prompt</h3>
          <p className="text-sm text-[var(--text-muted)] text-center leading-relaxed">
            AI generates everything — cinematic images, video animation,
            scroll frames, and the complete website. Just describe what you want.
          </p>
          <div className="mt-4 flex gap-2 flex-wrap justify-center">
            {["Imagen 3", "Veo 3", "Gemini Pro"].map((tag) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded bg-[var(--accent)]/10 text-[var(--accent)]">
                {tag}
              </span>
            ))}
          </div>
        </button>

        {/* Option B: Upload Video */}
        <button
          onClick={() => goToStep("upload")}
          className="group flex flex-col items-center p-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-light)] hover:border-white/20 transition-all duration-300 text-left hover:scale-[1.02]"
        >
          <div className="w-16 h-16 mb-5 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white/60">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-2 text-white">Upload Your Video</h3>
          <p className="text-sm text-[var(--text-muted)] text-center leading-relaxed">
            Already have a cinematic video? Upload it and we'll extract the
            scroll frames. AI designs the website to match.
          </p>
          <div className="mt-4 flex gap-2 flex-wrap justify-center">
            {["MP4", "MOV", "WebM"].map((tag) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-[var(--text-muted)]">
                {tag}
              </span>
            ))}
          </div>
        </button>
      </div>

      {/* How it works */}
      <div className="mt-20 grid grid-cols-1 md:grid-cols-5 gap-4 max-w-4xl w-full">
        {[
          { step: "01", title: "Describe", desc: "Tell AI the website and visual style you want" },
          { step: "02", title: "AI Image", desc: "Cinematic backgrounds generated from your prompt" },
          { step: "03", title: "AI Video", desc: "Images animated into smooth 8-second videos" },
          { step: "04", title: "Frames", desc: "400+ frames extracted for scroll playback" },
          { step: "05", title: "Deploy", desc: "Download ZIP or deploy to Vercel" },
        ].map((item) => (
          <div key={item.step} className="text-center">
            <div className="text-2xl font-bold text-[var(--accent)]/40 mb-2">{item.step}</div>
            <div className="text-sm font-medium text-white mb-1">{item.title}</div>
            <div className="text-xs text-[var(--text-muted)] leading-relaxed">{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
