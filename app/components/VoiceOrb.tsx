"use client";

export type OrbState = "idle" | "listening" | "speaking";

interface VoiceOrbProps {
  state: OrbState;
  size?: number;
  onClick?: () => void;
}

function orbPalette(state: OrbState) {
  if (state === "listening") {
    return {
      core: "#0A6CFF",
      edge: "#0040DD",
      halo: "rgba(0,108,255,0.20)",
    };
  }
  if (state === "speaking") {
    return {
      core: "#34C759",
      edge: "#1F9D4A",
      halo: "rgba(52,199,89,0.20)",
    };
  }
  return {
    core: "#7AB6FF",
    edge: "#3B8BFF",
    halo: "rgba(122,182,255,0.16)",
  };
}

export function VoiceOrb({ state, size = 124, onClick }: VoiceOrbProps) {
  const { core, edge, halo } = orbPalette(state);
  const label =
    state === "listening" ? "Listening" :
    state === "speaking"  ? "Speaking"  :
    "Tap to talk";
  const dotColor = state === "speaking" ? "var(--vr-green)" : "var(--vr-blue)";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <button
        onClick={onClick}
        aria-label={label}
        style={{
          appearance: "none", border: "none", padding: 0,
          cursor: "pointer", flexShrink: 0,
          width: size, height: size, borderRadius: "50%",
          background: `radial-gradient(circle at 35% 30%, #ffffff44, transparent 55%), radial-gradient(circle at 50% 60%, ${core}, ${edge})`,
          boxShadow: `0 0 0 10px ${halo}, 0 14px 32px ${halo}, inset 0 -10px 22px rgba(0,0,0,0.12)`,
          transform: state !== "idle" ? "scale(1.04)" : "scale(1)",
          transition: "transform 600ms cubic-bezier(.4,0,.2,1), box-shadow 400ms ease, background 400ms ease",
          animation: state !== "idle" ? "vr-breathe 2.4s ease-in-out infinite" : "none",
        }}
      />
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        fontSize: 13, fontWeight: 500, lineHeight: 1, letterSpacing: 0.1,
        color: "var(--vr-text3)",
      }}>
        {state !== "idle" && (
          <span style={{
            width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
            background: dotColor,
            boxShadow: `0 0 0 4px ${state === "speaking" ? "rgba(52,199,89,.18)" : "rgba(0,122,255,.18)"}`,
          }} />
        )}
        {label}
      </div>
    </div>
  );
}
