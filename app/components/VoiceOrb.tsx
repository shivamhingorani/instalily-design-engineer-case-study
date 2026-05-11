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
      edge: "#003DC7",
      halo: "rgba(10,108,255,0.28)",
      ring: "rgba(10,108,255,0.50)",
      dot:  "var(--vr-blue)",
      dotGlow: "rgba(0,122,255,.22)",
    };
  }
  if (state === "speaking") {
    return {
      core: "#34C759",
      edge: "#1A8F40",
      halo: "rgba(52,199,89,0.24)",
      ring: "rgba(52,199,89,0.45)",
      dot:  "var(--vr-green)",
      dotGlow: "rgba(52,199,89,.22)",
    };
  }
  return {
    core: "#7AB6FF",
    edge: "#3B8BFF",
    halo: "rgba(122,182,255,0.13)",
    ring: "transparent",
    dot:  "var(--vr-text4)",
    dotGlow: "transparent",
  };
}

export function VoiceOrb({ state, size = 124, onClick }: VoiceOrbProps) {
  const { core, edge, halo, ring, dot, dotGlow } = orbPalette(state);
  const isActive = state !== "idle";

  const label =
    state === "listening" ? "Listening…" :
    state === "speaking"  ? "Speaking…"  :
    "Tap to start";

  // Rings: 3 for listening, 2 for speaking (tighter cadence)
  const ringCount  = state === "listening" ? 3 : state === "speaking" ? 2 : 0;
  const ringPeriod = state === "listening" ? 2.1 : 1.7;
  const ringGap    = state === "listening" ? 0.55 : 0.55;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>

      {/* Rings + orb */}
      <div style={{
        position: "relative",
        width: size, height: size,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>

        {/* Expanding ripple rings */}
        {Array.from({ length: ringCount }, (_, i) => (
          <div
            key={i}
            aria-hidden
            style={{
              position: "absolute",
              width: size, height: size,
              borderRadius: "50%",
              border: `2px solid ${ring}`,
              animation: `vr-ring-out ${ringPeriod}s ${i * ringGap}s ease-out infinite`,
              pointerEvents: "none",
            }}
          />
        ))}

        {/* Orb button */}
        <button
          onClick={onClick}
          aria-label={label}
          style={{
            position: "relative",
            appearance: "none", border: "none", padding: 0,
            cursor: "pointer", flexShrink: 0,
            width: size, height: size, borderRadius: "50%",
            background: `radial-gradient(circle at 35% 30%, #ffffff44, transparent 55%),
                         radial-gradient(circle at 50% 65%, ${core}, ${edge})`,
            boxShadow: `0 0 0 ${isActive ? 14 : 8}px ${halo},
                        0 ${isActive ? 20 : 12}px ${isActive ? 44 : 28}px ${halo},
                        inset 0 -10px 22px rgba(0,0,0,0.14)`,
            transform: isActive ? "scale(1.07)" : "scale(1)",
            transition: [
              "transform 500ms cubic-bezier(.4,0,.2,1)",
              "box-shadow 400ms ease",
              "background 400ms ease",
            ].join(", "),
            animation: isActive ? "vr-breathe 2.2s ease-in-out infinite" : "none",
          }}
        />
      </div>

      {/* State label */}
      <div style={{
        display: "flex", alignItems: "center", gap: 7,
        fontSize: 13, fontWeight: 500, lineHeight: 1, letterSpacing: 0.1,
        color: isActive ? "var(--vr-text2)" : "var(--vr-text4)",
        transition: "color 300ms ease",
      }}>
        <span style={{
          width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
          background: dot,
          boxShadow: isActive ? `0 0 0 4px ${dotGlow}` : "none",
          animation: isActive ? "vr-pulse 1.4s ease-in-out infinite" : "none",
          transition: "background 300ms ease, box-shadow 300ms ease",
        }} />
        {label}
      </div>
    </div>
  );
}
