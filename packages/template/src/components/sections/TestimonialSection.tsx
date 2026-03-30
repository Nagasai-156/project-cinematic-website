import type { TestimonialSection as TestimonialData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: TestimonialData;
  active: boolean;
}

export function TestimonialSection({ data, active }: Props) {
  const isCards = data.layout === "cards";

  return (
    <div className="w-full max-w-5xl mx-auto px-6 text-center">
      {data.heading && (
        <Animated animation="fade-up" delay={0} active={active}>
          <h2 className="text-3xl md:text-4xl font-light mb-12" style={{ fontFamily: "var(--cwb-font-heading)" }}>
            {data.heading}
          </h2>
        </Animated>
      )}

      <div className={isCards ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-12 items-center"}>
        {data.quotes.map((q, i) => (
          <Animated key={i} animation="fade-up" delay={150 + i * 150} active={active}>
            <div
              className={`${isCards ? "p-8 text-left" : "max-w-2xl"}`}
              style={isCards ? {
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "var(--cwb-radius, 0)",
                backdropFilter: "blur(20px)",
              } : undefined}
            >
              <p
                className={`${isCards ? "text-sm" : "text-xl md:text-2xl"} italic leading-relaxed mb-6`}
                style={{ color: "var(--cwb-text)" }}
              >
                "{q.text}"
              </p>
              <div className="flex items-center gap-3">
                {q.avatar && (
                  <img src={q.avatar} alt={q.author} className="w-10 h-10 rounded-full object-cover" />
                )}
                <div className={isCards ? "text-left" : ""}>
                  <p className="text-sm font-medium">{q.author}</p>
                  <p className="text-xs" style={{ color: "var(--cwb-muted)" }}>{q.role}</p>
                </div>
              </div>
            </div>
          </Animated>
        ))}
      </div>
    </div>
  );
}
