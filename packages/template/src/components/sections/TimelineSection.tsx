import type { TimelineSection as TimelineData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: TimelineData;
  active: boolean;
}

export function TimelineSection({ data, active }: Props) {
  return (
    <div className="w-full max-w-3xl mx-auto px-6">
      <Animated animation="fade-up" delay={0} active={active}>
        <h2 className="text-3xl md:text-4xl font-light mb-12 text-center" style={{ fontFamily: "var(--cwb-font-heading)" }}>
          {data.heading}
        </h2>
      </Animated>

      <div className="relative">
        {/* Timeline line */}
        <div
          className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px"
          style={{ background: "rgba(255,255,255,0.08)" }}
        />

        <div className="flex flex-col gap-12">
          {data.events.map((event, i) => {
            const isLeft = i % 2 === 0;
            return (
              <Animated key={i} animation={isLeft ? "slide-right" : "slide-left"} delay={150 + i * 120} active={active}>
                <div className={`relative flex flex-col md:flex-row items-start gap-6 ${isLeft ? "md:flex-row" : "md:flex-row-reverse"} md:text-${isLeft ? "right" : "left"}`}>
                  <div className="flex-1 pl-12 md:pl-0">
                    <span
                      className="text-xs font-medium uppercase tracking-[0.15em] block mb-2"
                      style={{ color: "var(--cwb-accent)" }}
                    >
                      {event.year}
                    </span>
                    <h3 className="text-lg font-medium mb-2" style={{ fontFamily: "var(--cwb-font-heading)" }}>
                      {event.title}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--cwb-muted)" }}>
                      {event.description}
                    </p>
                  </div>

                  {/* Dot */}
                  <div
                    className="absolute left-2.5 md:left-1/2 top-1 w-3 h-3 rounded-full -translate-x-1/2"
                    style={{ background: "var(--cwb-accent)", boxShadow: `0 0 12px var(--cwb-accent)` }}
                  />

                  <div className="flex-1 hidden md:block" />
                </div>
              </Animated>
            );
          })}
        </div>
      </div>
    </div>
  );
}
