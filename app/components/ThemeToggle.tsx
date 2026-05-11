"use client";

import { Theme } from "../hooks/useTheme";

interface ThemeToggleProps {
  theme: Theme;
  onChange: (t: Theme) => void;
  compact?: boolean;
}

export function ThemeToggle({ theme, onChange, compact }: ThemeToggleProps) {
  const w = compact ? 52 : 58;
  const knob = compact ? 22 : 24;
  const isDark = theme === "dark";

  return (
    <button
      onClick={() => onChange(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      style={{
        appearance: "none", background: "none", border: "none", padding: 0,
        cursor: "pointer",
        width: w, height: knob + 4, borderRadius: 999,
        backgroundColor: isDark ? "#3A3A3C" : "#E5E5EA",
        position: "relative",
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,.04)",
        transition: "background-color .28s ease",
        display: "inline-block", flexShrink: 0,
      }}
    >
      <span style={{
        position: "absolute", top: 0, bottom: 0, left: 6,
        display: "flex", alignItems: "center",
        fontSize: 11, lineHeight: 1,
        color: isDark ? "#8E8E93" : "#8A5A00",
        opacity: isDark ? 0.5 : 1, transition: "opacity .2s",
        userSelect: "none",
      }}>☀</span>
      <span style={{
        position: "absolute", top: 0, bottom: 0, right: 6,
        display: "flex", alignItems: "center",
        fontSize: 10, lineHeight: 1,
        color: isDark ? "#E5E5EA" : "#8E8E93",
        opacity: isDark ? 1 : 0.5, transition: "opacity .2s",
        userSelect: "none",
      }}>☾</span>
      <span style={{
        position: "absolute", top: 2,
        left: isDark ? w - knob - 2 : 2,
        width: knob, height: knob, borderRadius: "50%",
        background: "#FFFFFF",
        boxShadow: "0 1px 2px rgba(0,0,0,.20), 0 2px 6px rgba(0,0,0,.10)",
        transition: "left .28s cubic-bezier(.4,0,.2,1)",
      }} />
    </button>
  );
}
