"use client";

import React from "react";
import { Card, CardHeader, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { StatusPill } from "./StatusPill";

export type ToolCallStatus = "pending" | "success" | "error";

export interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
  status: ToolCallStatus;
  result?: unknown;
  timestamp: Date;
}

interface ActionFeedProps {
  toolCalls: ToolCall[];
  userActionCount: number;
  quickActionsSlot?: React.ReactNode;
}

function formatTime(d: Date) {
  let h = d.getHours(), m = d.getMinutes();
  const ap = h >= 12 ? "PM" : "AM";
  h = ((h + 11) % 12) + 1;
  return `${h}:${String(m).padStart(2, "0")} ${ap}`;
}

function monogram(name: string) {
  return name.split("_").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

function titleCase(name: string) {
  return name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function resultString(result: unknown): string {
  if (!result) return "";
  if (typeof result === "string") return result;
  const r = result as Record<string, unknown>;
  if (typeof r.message === "string") return r.message;
  return JSON.stringify(result);
}

function ToolCallCard({ call, defaultOpen }: { call: ToolCall; defaultOpen: boolean }) {
  const [open, setOpen] = React.useState(defaultOpen);
  const argEntries = Object.entries(call.args);
  const resStr = resultString(call.result);

  return (
    <Card className="vr-fade-up">
      {/* Header row — clickable to expand */}
      <CardHeader
        className="cursor-pointer w-full"
        onClick={() => setOpen((o) => !o)}
        style={{ paddingBottom: open ? undefined : 12 }}
      >
        {/* Monogram chip */}
        <span style={{
          width: 26, height: 26, borderRadius: 7, flexShrink: 0,
          background: "var(--vr-surface-alt)",
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          color: "var(--vr-blue)",
          fontSize: 13, fontWeight: 600, lineHeight: 1,
          fontFamily: '"SF Mono", "JetBrains Mono", Menlo, ui-monospace, monospace',
        }}>
          {monogram(call.name)}
        </span>

        {/* Title + time */}
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.2, color: "var(--vr-text)", letterSpacing: "-0.01em" }}>
            {titleCase(call.name)}
          </span>
          <span style={{ fontSize: 11.5, fontWeight: 400, lineHeight: 1.2, color: "var(--vr-text4)" }}>
            {formatTime(call.timestamp)}
          </span>
        </span>

        <StatusPill status={call.status} />

        {/* Chevron */}
        <span style={{
          width: 22, height: 22, flexShrink: 0,
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          color: "var(--vr-text4)",
          transform: open ? "rotate(180deg)" : "rotate(0deg)",
          transition: "transform .18s ease",
          fontSize: 11, fontWeight: 600, lineHeight: 1,
        }}>⌄</span>
      </CardHeader>

      {/* Body */}
      {open && (
        <CardContent>
          {/* Args */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {argEntries.map(([k, v]) => (
              <div key={k} style={{ display: "flex", gap: 10, alignItems: "baseline" }}>
                <span style={{
                  fontSize: 11.5, fontWeight: 500, lineHeight: 1.4,
                  color: "var(--vr-text4)", minWidth: 78, flexShrink: 0, letterSpacing: 0.05,
                }}>{k}</span>
                <Badge variant="default" className="font-mono text-[11.5px] rounded-md font-medium" style={{
                  background: "var(--vr-arg-chip-bg)", color: "var(--vr-text)",
                  wordBreak: "break-word", borderRadius: 6,
                }}>
                  {Array.isArray(v) ? (v as unknown[]).join(", ") : String(v)}
                </Badge>
              </div>
            ))}
          </div>

          {/* Result strip */}
          {resStr && (
            <div style={{
              fontSize: 12.5, fontWeight: 400, lineHeight: 1.4,
              color: "var(--vr-success-fg)", background: "var(--vr-success-bg)",
              padding: "8px 10px", borderRadius: 8,
              display: "flex", gap: 8, alignItems: "flex-start",
            }}>
              <span style={{ color: "var(--vr-green)", fontWeight: 700, fontSize: 12, lineHeight: 1.4 }}>✓</span>
              <span>{resStr}</span>
            </div>
          )}

          {/* Pending spinner */}
          {call.status === "pending" && (
            <div style={{
              fontSize: 12.5, fontWeight: 400, lineHeight: 1.4,
              color: "var(--vr-text3)", padding: "6px 2px",
              display: "flex", gap: 8, alignItems: "center",
            }}>
              <span style={{
                width: 12, height: 12, borderRadius: "50%", flexShrink: 0,
                border: "2px solid var(--vr-surface-alt)",
                borderTopColor: "var(--vr-amber)",
                animation: "vr-spin 0.9s linear infinite",
                display: "inline-block",
              }} />
              Awaiting confirmation
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

export function ActionFeed({ toolCalls, userActionCount, quickActionsSlot }: ActionFeedProps) {
  const total = toolCalls.length + userActionCount;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {/* Section header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "2px 2px 6px",
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1, color: "var(--vr-text)", letterSpacing: -0.1 }}>
            Agent Actions
          </span>
          <span style={{ fontSize: 12, fontWeight: 400, lineHeight: 1, color: "var(--vr-text4)" }}>
            {total} {total === 1 ? "action" : "actions"} this call
          </span>
        </div>
        <Badge variant="default">Auto-run</Badge>
      </div>

      {/* Quick action pills */}
      {quickActionsSlot && (
        <div style={{ paddingBottom: 4 }}>
          {quickActionsSlot}
        </div>
      )}

      {/* Empty state */}
      {toolCalls.length === 0 && userActionCount === 0 && (
        <div style={{
          padding: 24, borderRadius: 12, background: "var(--vr-surface)",
          fontSize: 13, lineHeight: 1.5, color: "var(--vr-text4)", textAlign: "center",
        }}>
          Actions appear here as the assistant calls tools.
        </div>
      )}

      {toolCalls.map((call, i) => (
        <ToolCallCard key={call.id} call={call} defaultOpen={i === toolCalls.length - 1} />
      ))}
    </div>
  );
}
