import type { GallerySection as GalleryData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: GalleryData;
  active: boolean;
}

export function GallerySection({ data, active }: Props) {
  const cols: Record<number, string> = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-6">
      {data.heading && (
        <Animated animation="fade-up" delay={0} active={active}>
          <h2 className="text-3xl md:text-4xl font-light mb-10 text-center" style={{ fontFamily: "var(--cwb-font-heading)" }}>
            {data.heading}
          </h2>
        </Animated>
      )}

      <div className={`grid gap-4 ${cols[data.columns] ?? cols[3]}`}>
        {data.items.map((item, i) => (
          <Animated key={i} animation="fade-up" delay={100 + i * 80} active={active}>
            <div className="relative overflow-hidden group" style={{ borderRadius: "var(--cwb-radius, 0)" }}>
              <img
                src={item.src}
                alt={item.alt}
                className="w-full h-64 object-cover transition-transform duration-700 group-hover:scale-105"
              />
              {item.caption && (
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4">
                  <span className="text-sm text-white">{item.caption}</span>
                </div>
              )}
            </div>
          </Animated>
        ))}
      </div>
    </div>
  );
}
