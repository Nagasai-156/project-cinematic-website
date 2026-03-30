import type { FormSection as FormData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: FormData;
  active: boolean;
}

export function FormSection({ data, active }: Props) {
  return (
    <div className="w-full max-w-xl mx-auto px-6 text-center">
      <Animated animation="fade-up" delay={0} active={active}>
        <h2 className="text-3xl md:text-4xl font-light mb-4" style={{ fontFamily: "var(--cwb-font-heading)" }}>
          {data.heading}
        </h2>
      </Animated>

      {data.subheading && (
        <Animated animation="fade-up" delay={100} active={active}>
          <p className="text-base mb-8" style={{ color: "var(--cwb-muted)" }}>{data.subheading}</p>
        </Animated>
      )}

      <Animated animation="fade-up" delay={200} active={active}>
        <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
          {data.fields.map((field, i) => (
            <div key={i}>
              {field.type === "textarea" ? (
                <textarea
                  placeholder={field.placeholder}
                  rows={4}
                  className="w-full px-4 py-3 text-sm outline-none transition-colors duration-200"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "var(--cwb-radius, 0)",
                    color: "var(--cwb-text)",
                    resize: "vertical",
                  }}
                />
              ) : (
                <input
                  type={field.type}
                  placeholder={field.placeholder}
                  className="w-full px-4 py-3 text-sm outline-none transition-colors duration-200"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "var(--cwb-radius, 0)",
                    color: "var(--cwb-text)",
                  }}
                />
              )}
            </div>
          ))}
          <button
            type="submit"
            className="mt-2 px-8 py-3 text-sm font-medium uppercase tracking-wide text-white cursor-pointer border-none transition-all duration-300"
            style={{
              background: "var(--cwb-accent)",
              borderRadius: "var(--cwb-radius, 0)",
            }}
          >
            {data.submitText}
          </button>
        </form>
      </Animated>
    </div>
  );
}
