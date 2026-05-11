"use client";

import { Theme } from "../hooks/useTheme";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "./ui/button";

interface HeaderProps {
  recording: boolean;
  elapsed: string;
  compact?: boolean;
  onEnd: () => void;
  theme: Theme;
  onThemeChange: (t: Theme) => void;
  callContext?: { company: string; contact?: string } | null;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

export function Header({
  recording, elapsed, compact, onEnd, theme, onThemeChange,
  callContext, sidebarOpen, onToggleSidebar,
}: HeaderProps) {
  return (
    <header style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: compact ? "10px 12px 10px 10px" : "14px 24px 14px 16px",
      borderBottom: "1px solid var(--vr-hairline-soft)",
      background: "var(--vr-glass-bg)",
      backdropFilter: "saturate(180%) blur(20px)",
      WebkitBackdropFilter: "saturate(180%) blur(20px)" as string,
      flexShrink: 0,
      position: "sticky" as const, top: 0, zIndex: 50,
      gap: 10,
    }}>
      {/* Left: sidebar toggle + user identity */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, overflow: "hidden" }}>
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? "Close sessions panel" : "Open sessions panel"}
            title={sidebarOpen ? "Close sessions" : "Session history"}
            style={{
              appearance: "none", border: "none", cursor: "pointer",
              width: compact ? 28 : 32, height: compact ? 28 : 32,
              borderRadius: 8, flexShrink: 0,
              background: sidebarOpen ? "var(--vr-chip-bg)" : "var(--vr-surface-alt)",
              color: sidebarOpen ? "var(--vr-blue)" : "var(--vr-text3)",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "background .15s ease, color .15s ease",
            }}
          >
            {/* Panel-left icon */}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
              <line x1="5.5" y1="2.5" x2="5.5" y2="13.5" stroke="currentColor" strokeWidth="1.25" />
            </svg>
          </button>
        )}

        {/* Avatar */}
        <img
          src="https://i.pravatar.cc/40?img=68"
          alt="John Appleseed"
          style={{
            width: compact ? 26 : 30,
            height: compact ? 26 : 30,
            borderRadius: "50%",
            flexShrink: 0,
            objectFit: "cover",
            boxShadow: "0 0 0 1.5px var(--vr-hairline)",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, overflow: "hidden" }}>
          <span style={{
            fontSize: compact ? 13 : 14, fontWeight: 600, lineHeight: 1,
            color: "var(--vr-text)", letterSpacing: -0.2, whiteSpace: "nowrap",
          }}>John Appleseed</span>
          <span style={{
            fontSize: compact ? 11 : 12, fontWeight: 400, lineHeight: 1,
            color: callContext ? "var(--vr-text3)" : "var(--vr-text4)",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            transition: "color .2s ease",
          }}>
            {callContext ? callContext.company : "No active call"}
          </span>
        </div>
      </div>

      {/* Right: status + toggle + end */}
      <div style={{ display: "flex", alignItems: "center", gap: compact ? 8 : 10, flexShrink: 0 }}>
        {recording && (
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "4px 10px 4px 8px", borderRadius: 999,
            background: "var(--vr-rec-bg)", color: "var(--vr-rec-fg)",
            fontSize: 11.5, fontWeight: 600, letterSpacing: 0.2, lineHeight: 1,
            whiteSpace: "nowrap",
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
              background: "var(--vr-red)",
              animation: "vr-pulse 1.3s ease-in-out infinite",
            }} />
            {`REC · ${elapsed}`}
          </span>
        )}
        <ThemeToggle theme={theme} onChange={onThemeChange} compact={compact} />
        <Button onClick={onEnd} size={compact ? "sm" : "default"}>
          New session
        </Button>
      </div>
    </header>
  );
}
