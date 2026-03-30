interface Props {
  progress: number; // 0-100
  title?: string;
  done: boolean;
}

export function LoadingScreen({ progress, title, done }: Props) {
  return (
    <div className={`cwb-loader ${done ? "done" : ""}`}>
      <p className="text-sm font-light tracking-[0.2em] uppercase" style={{ color: "var(--cwb-muted)" }}>
        {title ?? "Loading experience"}
      </p>
      <div className="cwb-loader-bar">
        <div className="cwb-loader-fill" style={{ width: `${progress}%` }} />
      </div>
      <p className="text-xs mt-3" style={{ color: "var(--cwb-muted)", opacity: 0.5 }}>
        {progress}%
      </p>
    </div>
  );
}
