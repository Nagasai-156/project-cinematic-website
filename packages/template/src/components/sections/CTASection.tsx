import type { CTASection as CTAData } from "../../lib/types";
import { Animated } from "../ui/Animated";
import { Button } from "../ui/Button";

interface Props {
  data: CTAData;
  active: boolean;
}

export function CTASection({ data, active }: Props) {
  const layouts: Record<string, string> = {
    center: "items-center text-center",
    left: "items-start text-left",
    split: "items-center text-center",
  };

  return (
    <div className={`flex flex-col gap-6 w-full max-w-3xl mx-auto px-6 ${layouts[data.layout] ?? layouts.center}`}>
      <Animated animation="fade-up" delay={0} active={active}>
        <h2
          className="text-3xl md:text-4xl lg:text-5xl font-light"
          style={{ fontFamily: "var(--cwb-font-heading)" }}
        >
          {data.heading}
        </h2>
      </Animated>

      {data.subheading && (
        <Animated animation="fade-up" delay={150} active={active}>
          <p className="text-base md:text-lg max-w-xl" style={{ color: "var(--cwb-muted)" }}>
            {data.subheading}
          </p>
        </Animated>
      )}

      <Animated animation="fade-up" delay={300} active={active}>
        <div className="mt-4">
          <Button text={data.button.text} href={data.button.href} variant="primary" />
        </div>
      </Animated>
    </div>
  );
}
