import type { HeroSection as HeroData } from "../../lib/types";
import { Animated } from "../ui/Animated";
import { Button } from "../ui/Button";

interface Props {
  data: HeroData;
  active: boolean;
}

export function HeroSection({ data, active }: Props) {
  const layouts: Record<string, string> = {
    center: "items-center justify-center text-center",
    left: "items-start justify-center text-left max-w-2xl",
    bottom: "items-end justify-center text-center pb-20",
  };

  return (
    <div className={`flex flex-col gap-6 w-full px-6 md:px-16 lg:px-24 ${layouts[data.layout] ?? layouts.center}`}>
      {data.badge && (
        <Animated animation="fade-in" delay={0} active={active}>
          <span
            className="inline-block px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] rounded-full"
            style={{
              background: "rgba(255,255,255,0.06)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "var(--cwb-accent)",
            }}
          >
            {data.badge}
          </span>
        </Animated>
      )}

      <Animated animation="fade-up" delay={100} active={active}>
        <h1
          className="text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-light leading-[0.95] tracking-tight"
          style={{ fontFamily: "var(--cwb-font-heading)" }}
        >
          {data.heading}
        </h1>
      </Animated>

      {data.subheading && (
        <Animated animation="fade-up" delay={250} active={active}>
          <p className="text-base md:text-lg lg:text-xl max-w-xl leading-relaxed" style={{ color: "var(--cwb-muted)" }}>
            {data.subheading}
          </p>
        </Animated>
      )}

      {data.buttons && data.buttons.length > 0 && (
        <Animated animation="fade-up" delay={400} active={active}>
          <div className="flex flex-wrap gap-4 mt-4">
            {data.buttons.map((btn, i) => (
              <Button key={i} text={btn.text} href={btn.href} variant={btn.variant} />
            ))}
          </div>
        </Animated>
      )}
    </div>
  );
}
