"use client";

import { Badge } from "./ui/badge";

export type MobileTab = "chat" | "actions";

interface MobileTabBarProps {
  tab: MobileTab;
  setTab: (t: MobileTab) => void;
  actionCount: number;
}

export function MobileTabBar({ tab, setTab, actionCount }: MobileTabBarProps) {
  const tabs: { id: MobileTab; label: string; glyph: string }[] = [
    { id: "chat",    label: "Transcript", glyph: "💬" },
    { id: "actions", label: "Actions",    glyph: "⚡" },
  ];

  return (
    <div style={{
      position: "absolute", bottom: 0, left: 0, right: 0,
      display: "flex",
      background: "var(--vr-bottom-bar-bg)",
      backdropFilter: "saturate(180%) blur(22px)",
      WebkitBackdropFilter: "saturate(180%) blur(22px)" as string,
      borderTop: "1px solid var(--vr-hairline-soft)",
      paddingBottom: 6,
    }}>
      {tabs.map(({ id, label, glyph }) => {
        const active = tab === id;
        return (
          <button
            key={id}
            onClick={() => setTab(id)}
            style={{
              appearance: "none", border: "none", background: "none",
              cursor: "pointer", flex: 1, padding: "12px 0 14px",
              color: active ? "var(--vr-blue)" : "var(--vr-text3)",
              fontSize: 11.5, fontWeight: 600, letterSpacing: 0.2, lineHeight: 1,
              display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            }}
          >
            <span style={{
              width: 18, height: 18, borderRadius: 5,
              background: active ? "var(--vr-chip-bg)" : "var(--vr-surface-alt)",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, lineHeight: 1,
              color: active ? "var(--vr-blue)" : "var(--vr-text3)",
              position: "relative",
            }}>
              {glyph}
              {id === "actions" && actionCount > 0 && (
                <Badge
                  variant="count"
                  className="absolute -top-1 -right-1.5"
                >
                  {actionCount}
                </Badge>
              )}
            </span>
            {label}
          </button>
        );
      })}
    </div>
  );
}
