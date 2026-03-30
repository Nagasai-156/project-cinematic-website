import type { LogoCloudSection as LogoCloudData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: LogoCloudData;
  active: boolean;
}

export function LogoCloudSection({ data, active }: Props) {
  return (
    <div className="w-full max-w-4xl mx-auto px-6 text-center">
      {data.heading && (
        <Animated animation="fade-up" delay={0} active={active}>
          <p className="text-sm uppercase tracking-[0.2em] mb-8" style={{ color: "var(--cwb-muted)" }}>
            {data.heading}
          </p>
        </Animated>
      )}

      <Animated animation="fade-in" delay={150} active={active}>
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
          {data.logos.map((logo, i) => (
            <div
              key={i}
              className="flex items-center justify-center opacity-50 hover:opacity-100 transition-opacity duration-300"
              style={{ minWidth: "80px" }}
            >
              {logo.src ? (
                <img src={logo.src} alt={logo.name} className="h-8 md:h-10 w-auto object-contain filter brightness-0 invert" />
              ) : (
                <span className="text-sm font-medium tracking-wide" style={{ color: "var(--cwb-muted)" }}>
                  {logo.name}
                </span>
              )}
            </div>
          ))}
        </div>
      </Animated>
    </div>
  );
}
