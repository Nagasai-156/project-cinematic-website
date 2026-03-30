import type { TeamSection as TeamData } from "../../lib/types";
import { Animated } from "../ui/Animated";

interface Props {
  data: TeamData;
  active: boolean;
}

export function TeamSection({ data, active }: Props) {
  return (
    <div className="w-full max-w-5xl mx-auto px-6 text-center">
      <Animated animation="fade-up" delay={0} active={active}>
        <h2 className="text-3xl md:text-4xl font-light mb-12" style={{ fontFamily: "var(--cwb-font-heading)" }}>
          {data.heading}
        </h2>
      </Animated>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {data.members.map((member, i) => (
          <Animated key={i} animation="fade-up" delay={150 + i * 100} active={active}>
            <div className="flex flex-col items-center gap-3">
              {member.avatar ? (
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="w-24 h-24 rounded-full object-cover"
                  style={{ border: "2px solid rgba(255,255,255,0.06)" }}
                />
              ) : (
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center text-2xl font-light"
                  style={{ background: "rgba(255,255,255,0.05)", color: "var(--cwb-accent)" }}
                >
                  {member.name.charAt(0)}
                </div>
              )}
              <h3 className="text-sm font-medium">{member.name}</h3>
              <p className="text-xs" style={{ color: "var(--cwb-muted)" }}>{member.role}</p>
            </div>
          </Animated>
        ))}
      </div>
    </div>
  );
}
