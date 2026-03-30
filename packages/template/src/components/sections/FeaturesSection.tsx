import type { FeaturesSection as FeaturesData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: FeaturesData;
  active: boolean;
}

export function FeaturesSection({ data, active }: Props) {
  const cols: Record<number, string> = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  };

  return (
    <div className={`w-full max-w-6xl mx-auto px-6 ${data.layout === "left" ? "text-left" : "text-center"}`}>
      {data.heading && (
        <Animated animation="fade-up" delay={0} active={active}>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-light mb-4" style={{ fontFamily: "var(--cwb-font-heading)" }}>
            {data.heading}
          </h2>
        </Animated>
      )}

      {data.subheading && (
        <Animated animation="fade-up" delay={100} active={active}>
          <p className="text-base md:text-lg mb-12 max-w-2xl mx-auto" style={{ color: "var(--cwb-muted)" }}>
            {data.subheading}
          </p>
        </Animated>
      )}

      <div className={`grid gap-6 ${cols[data.columns] ?? cols[3]}`}>
        {data.items.map((item, i) => (
          <Animated key={i} animation="fade-up" delay={200 + i * 100} active={active}>
            <div
              className="p-6 md:p-8 text-left transition-all duration-300 hover:translate-y-[-2px]"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "var(--cwb-radius, 0)",
                backdropFilter: "blur(20px)",
              }}
            >
              <div className="text-2xl mb-4">{item.icon}</div>
              <h3 className="text-lg font-medium mb-2" style={{ fontFamily: "var(--cwb-font-heading)" }}>
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--cwb-muted)" }}>
                {item.description}
              </p>
            </div>
          </Animated>
        ))}
      </div>
    </div>
  );
}
