interface Props {
  progress: number; // 0-1
}

export function ProgressBar({ progress }: Props) {
  return (
    <div className="cwb-progress" style={{ width: `${progress * 100}%` }} />
  );
}
