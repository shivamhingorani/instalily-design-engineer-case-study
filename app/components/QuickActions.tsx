"use client";

import { Button } from "./ui/button";

export type QuickActionName = "search_context" | "create_task" | "save_note";

interface QuickActionsProps {
  onPick: (name: QuickActionName) => void;
}

const ITEMS: { id: QuickActionName; label: string; glyph: string }[] = [
  { id: "search_context", label: "Search context", glyph: "⌕" },
  { id: "create_task",    label: "Follow up",  glyph: "✓" },
  { id: "save_note",      label: "Save note",      glyph: "✎" },
];

export function QuickActions({ onPick }: QuickActionsProps) {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
      {ITEMS.map((item) => (
        <Button
          key={item.id}
          variant="outline"
          size="default"
          onClick={() => onPick(item.id)}
        >
          <span style={{ color: "var(--vr-blue)", fontSize: 13, fontWeight: 600, lineHeight: 1 }}>
            {item.glyph}
          </span>
          {item.label}
        </Button>
      ))}
    </div>
  );
}
