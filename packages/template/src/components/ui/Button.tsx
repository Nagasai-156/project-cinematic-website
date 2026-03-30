interface Props {
  text: string;
  href: string;
  variant: "primary" | "secondary" | "ghost";
}

export function Button({ text, href, variant }: Props) {
  const base = "inline-flex items-center justify-center px-8 py-3 text-sm font-medium tracking-wide uppercase transition-all duration-300 cursor-pointer";

  const variants: Record<string, string> = {
    primary:
      "text-white border-none relative overflow-hidden",
    secondary:
      "border border-current text-[var(--cwb-text)] bg-transparent hover:bg-white/5",
    ghost:
      "text-[var(--cwb-muted)] bg-transparent border-none hover:text-[var(--cwb-text)] underline underline-offset-4",
  };

  const style: React.CSSProperties = {};
  if (variant === "primary") {
    style.background = `var(--cwb-accent)`;
  }
  style.borderRadius = `var(--cwb-radius, 0)`;

  return (
    <a href={href} className={`${base} ${variants[variant] ?? variants.primary}`} style={style}>
      {text}
    </a>
  );
}
