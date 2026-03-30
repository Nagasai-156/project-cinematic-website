"use client";

import { useStudioStore } from "../lib/store";
import { ChooseFlow } from "../components/choose-flow";
import { UploadStep } from "../components/upload-step";
import { PromptStep } from "../components/prompt-step";
import { PromptOnlyStep } from "../components/prompt-only-step";
import { GenerationProgress } from "../components/generation-progress";
import { PreviewStep } from "../components/preview-step";

export default function Home() {
  const { view } = useStudioStore();

  return (
    <main className="min-h-screen">
      {view === "choose" && <ChooseFlow />}
      {view === "upload" && <UploadStep />}
      {view === "prompt" && <PromptStep />}
      {view === "prompt-only" && <PromptOnlyStep />}
      {view === "generating" && <GenerationProgress />}
      {view === "preview" && <PreviewStep />}
    </main>
  );
}
