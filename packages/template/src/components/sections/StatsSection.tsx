import type { StatsSection as StatsData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: StatsData;
  active: boolean;
}

export function StatsSection({ data, active }: Props) {
  const layouts: Record<string, string> = {
    center: "items-center text-center",
    left: "items-start text-left",
    split: "items-center text-center",
  };

  return (
    <div className={`flex flex-col gap-8 w-full max-w-5xl mx-auto px-6 ${layouts[data.layout] ?? layouts.center}`}>
      {data.heading && (
        <Animated animation="fade-up" delay={0} active={active}>
          <h2 className="text-3xl md:text-4xl font-light" style={{ fontFamily: "var(--cwb-font-heading)" }}>
            {data.heading}
          </h2>
        </Animated>
      )}

      <div className="flex flex-wrap justify-center gap-8 md:gap-16">
        {data.items.map((stat, i) => (
          <Animated key={i} animation="fade-up" delay={150 + i * 120} active={active}>
            <div className="flex flex-col items-center">
              <span
                className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight"
                style={{ color: "var(--cwb-accent)", fontFamily: "var(--cwb-font-heading)" }}
              >
                {stat.value}
              </span>
              <span className="text-xs md:text-sm uppercase tracking-[0.15em] mt-2" style={{ color: "var(--cwb-muted)" }}>
                {stat.label}
              </span>
            </div>
          </Animated>
        ))}
      </div>
    </div>
  );
}
