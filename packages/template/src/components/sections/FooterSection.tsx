import type { FooterSection as FooterData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: FooterData;
  active: boolean;
}

const socialIcons: Record<string, string> = {
  twitter: "𝕏",
  x: "𝕏",
  github: "GH",
  linkedin: "in",
  instagram: "IG",
  youtube: "YT",
  facebook: "FB",
  dribbble: "Dr",
  behance: "Be",
};

export function FooterSection({ data, active }: Props) {
  return (
    <div className="w-full max-w-5xl mx-auto px-6">
      <Animated animation="fade-up" delay={0} active={active}>
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8 py-8"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <span className="text-lg font-medium" style={{ fontFamily: "var(--cwb-font-heading)" }}>
              {data.brand}
            </span>
            {data.tagline && (
              <p className="text-xs" style={{ color: "var(--cwb-muted)" }}>{data.tagline}</p>
            )}
          </div>

          {/* Links */}
          {data.links && data.links.length > 0 && (
            <div className="flex flex-wrap gap-6">
              {data.links.map((link, i) => (
                <a
                  key={i}
                  href={link.href}
                  className="text-xs uppercase tracking-[0.15em] transition-colors duration-200 no-underline"
                  style={{ color: "var(--cwb-muted)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--cwb-text)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--cwb-muted)")}
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          {/* Socials */}
          {data.socials && data.socials.length > 0 && (
            <div className="flex gap-4">
              {data.socials.map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  className="w-8 h-8 flex items-center justify-center text-xs transition-colors duration-200 no-underline"
                  style={{
                    color: "var(--cwb-muted)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "50%",
                  }}
                  title={s.platform}
                >
                  {socialIcons[s.platform.toLowerCase()] ?? s.platform.slice(0, 2).toUpperCase()}
                </a>
              ))}
            </div>
          )}
        </div>

        {data.copyright && (
          <p className="text-center text-xs py-4" style={{ color: "var(--cwb-muted)", opacity: 0.6 }}>
            {data.copyright}
          </p>
        )}
      </Animated>
    </div>
  );
}
