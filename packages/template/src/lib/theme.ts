import type { ThemeData } from "./types";

/** Injects theme as CSS custom properties on :root */
export function applyTheme(theme: ThemeData) {
  const root = document.documentElement;

  // Colors
  root.style.setProperty("--cwb-bg", theme.colors.bg);
  root.style.setProperty("--cwb-surface", theme.colors.surface);
  root.style.setProperty("--cwb-text", theme.colors.text);
  root.style.setProperty("--cwb-muted", theme.colors.muted);
  root.style.setProperty("--cwb-accent", theme.colors.accent);
  root.style.setProperty("--cwb-accent-alt", theme.colors.accentAlt);

  // Fonts — inject Google Fonts
  const families = [theme.fonts.heading, theme.fonts.body]
    .filter((f, i, a) => a.indexOf(f) === i) // deduplicate
    .map((f) => f.replace(/ /g, "+"))
    .join("&family=");

  const linkId = "cwb-google-fonts";
  let link = document.getElementById(linkId) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = linkId;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  link.href = `https://fonts.googleapis.com/css2?family=${families}:wght@300;400;500;600;700;800;900&display=swap`;

  root.style.setProperty("--cwb-font-heading", `"${theme.fonts.heading}", sans-serif`);
  root.style.setProperty("--cwb-font-body", `"${theme.fonts.body}", sans-serif`);

  // Radius
  root.style.setProperty("--cwb-radius", theme.radius);

  // Background
  document.body.style.background = theme.colors.bg;
  document.body.style.color = theme.colors.text;
}

/** Returns Tailwind-compatible inline style for accent-colored elements */
export function accentGradient(accent: string, accentAlt: string): string {
  return `linear-gradient(135deg, ${accent}, ${accentAlt})`;
}
