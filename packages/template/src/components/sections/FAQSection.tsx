import { useState } from "react";
import type { FAQSection as FAQData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: FAQData;
  active: boolean;
}

export function FAQSection({ data, active }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="w-full max-w-3xl mx-auto px-6">
      <Animated animation="fade-up" delay={0} active={active}>
        <h2 className="text-3xl md:text-4xl font-light mb-10 text-center" style={{ fontFamily: "var(--cwb-font-heading)" }}>
          {data.heading}
        </h2>
      </Animated>

      <div className="flex flex-col gap-2">
        {data.items.map((item, i) => (
          <Animated key={i} animation="fade-up" delay={100 + i * 80} active={active}>
            <div
              className="overflow-hidden transition-colors duration-200"
              style={{
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <button
                className="w-full flex items-center justify-between py-5 text-left cursor-pointer bg-transparent border-none text-[var(--cwb-text)]"
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
              >
                <span className="text-sm md:text-base font-medium pr-4">{item.question}</span>
                <span
                  className="text-lg transition-transform duration-300 flex-shrink-0"
                  style={{ transform: openIndex === i ? "rotate(45deg)" : "none", color: "var(--cwb-accent)" }}
                >
                  +
                </span>
              </button>
              <div
                className="overflow-hidden transition-all duration-300"
                style={{
                  maxHeight: openIndex === i ? "300px" : "0",
                  opacity: openIndex === i ? 1 : 0,
                }}
              >
                <p className="text-sm leading-relaxed pb-5" style={{ color: "var(--cwb-muted)" }}>
                  {item.answer}
                </p>
              </div>
            </div>
          </Animated>
        ))}
      </div>
    </div>
  );
}
