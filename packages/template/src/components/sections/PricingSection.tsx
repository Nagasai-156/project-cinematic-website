import type { PricingSection as PricingData } from "../../lib/types";
import { Animated } from "../ui/Animated";
import { Button } from "../ui/Button";

interface Props {
  data: PricingData;
  active: boolean;
}

export function PricingSection({ data, active }: Props) {
  return (
    <div className="w-full max-w-6xl mx-auto px-6 text-center">
      <Animated animation="fade-up" delay={0} active={active}>
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-light mb-12" style={{ fontFamily: "var(--cwb-font-heading)" }}>
          {data.heading}
        </h2>
      </Animated>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.plans.map((plan, i) => (
          <Animated key={i} animation="fade-up" delay={200 + i * 120} active={active}>
            <div
              className="flex flex-col p-8 text-left transition-all duration-300 hover:translate-y-[-4px]"
              style={{
                background: plan.highlighted ? "rgba(var(--cwb-accent), 0.05)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${plan.highlighted ? "var(--cwb-accent)" : "rgba(255,255,255,0.06)"}`,
                borderRadius: "var(--cwb-radius, 0)",
                backdropFilter: "blur(20px)",
              }}
            >
              <h3 className="text-lg font-medium mb-2" style={{ fontFamily: "var(--cwb-font-heading)" }}>
                {plan.name}
              </h3>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-3xl md:text-4xl font-light">{plan.price}</span>
                {plan.period && <span className="text-sm" style={{ color: "var(--cwb-muted)" }}>/{plan.period}</span>}
              </div>
              <ul className="flex flex-col gap-2.5 mt-6 mb-8 flex-1">
                {plan.features.map((f, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm" style={{ color: "var(--cwb-muted)" }}>
                    <span style={{ color: "var(--cwb-accent)" }}>&#10003;</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Button text={plan.cta} href="#" variant={plan.highlighted ? "primary" : "secondary"} />
            </div>
          </Animated>
        ))}
      </div>
    </div>
  );
}
