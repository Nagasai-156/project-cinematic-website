import type { ContentSection as ContentData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: ContentData;
  active: boolean;
}

export function ContentSection({ data, active }: Props) {
  const isSplit = data.layout === "split" || data.layout === "right";
  const isRight = data.layout === "right";

  if (isSplit && data.image) {
    return (
      <div className={`flex flex-col md:flex-row ${isRight ? "md:flex-row-reverse" : ""} items-center gap-12 w-full max-w-6xl mx-auto px-6`}>
        <div className="flex-1">
          <Animated animation="fade-up" delay={0} active={active}>
            <h2 className="text-3xl md:text-4xl font-light mb-6" style={{ fontFamily: "var(--cwb-font-heading)" }}>
              {data.heading}
            </h2>
          </Animated>
          <Animated animation="fade-up" delay={150} active={active}>
            <p className="text-base leading-relaxed mb-6" style={{ color: "var(--cwb-muted)" }}>
              {data.body}
            </p>
          </Animated>
          {data.list && data.list.length > 0 && (
            <Animated animation="fade-up" delay={300} active={active}>
              <ul className="flex flex-col gap-3">
                {data.list.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm" style={{ color: "var(--cwb-muted)" }}>
                    <span style={{ color: "var(--cwb-accent)" }}>&#10003;</span>
                    {item}
                  </li>
                ))}
              </ul>
            </Animated>
          )}
        </div>
        <div className="flex-1">
          <Animated animation={isRight ? "slide-left" : "slide-right"} delay={200} active={active}>
            <img
              src={data.image}
              alt={data.heading}
              className="w-full h-auto object-cover"
              style={{ borderRadius: "var(--cwb-radius, 0)" }}
            />
          </Animated>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-6 w-full max-w-3xl mx-auto px-6 ${data.layout === "left" ? "text-left" : "text-center items-center"}`}>
      <Animated animation="fade-up" delay={0} active={active}>
        <h2 className="text-3xl md:text-4xl font-light" style={{ fontFamily: "var(--cwb-font-heading)" }}>
          {data.heading}
        </h2>
      </Animated>
      <Animated animation="fade-up" delay={150} active={active}>
        <p className="text-base leading-relaxed" style={{ color: "var(--cwb-muted)" }}>
          {data.body}
        </p>
      </Animated>
      {data.list && data.list.length > 0 && (
        <Animated animation="fade-up" delay={300} active={active}>
          <ul className="flex flex-col gap-3">
            {data.list.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm" style={{ color: "var(--cwb-muted)" }}>
                <span style={{ color: "var(--cwb-accent)" }}>&#10003;</span>
                {item}
              </li>
            ))}
          </ul>
        </Animated>
      )}
    </div>
  );
}
