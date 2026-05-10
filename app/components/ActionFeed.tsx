"use client";

import React from "react";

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
}

const TOOL_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  save_call_note: {
    label: "Save Note",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="8" y1="13" x2="16" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="8" y1="17" x2="14" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    color: "#6c8eff",
  },
  create_task: {
    label: "Create Task",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path d="M9 11l3 3L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    color: "#4ade80",
  },
  search_context: {
    label: "Search Context",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    color: "#f59e0b",
  },
};

function ArgValue({ value }: { value: unknown }): React.ReactElement {
  if (Array.isArray(value)) {
    return (
      <span style={{ color: "var(--text-secondary)" }}>
        [{(value as unknown[]).map((v, i) => (
          <span key={i}>
            <span style={{ color: "var(--green)" }}>"{String(v)}"</span>
            {i < value.length - 1 && <span style={{ color: "var(--text-muted)" }}>, </span>}
          </span>
        ))}]
      </span>
    );
  }
  if (typeof value === "string") {
    return <span style={{ color: "var(--green)" }}>"{value}"</span>;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return <span style={{ color: "#c792ea" }}>{String(value)}</span>;
  }
  return <span style={{ color: "var(--text-secondary)" }}>{JSON.stringify(value)}</span>;
}

function ToolCallCard({ call }: { call: ToolCall }): React.ReactElement {
  const [expanded, setExpanded] = React.useState<boolean>(true);
  const meta = TOOL_META[call.name] || { label: call.name, icon: null, color: "var(--accent)" };

  const resultData = call.result as Record<string, unknown> | null;

  return (
    <div
      className="animate-slide-in-right glass-card overflow-hidden"
      style={{ borderLeft: `2px solid ${meta.color}` }}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-3 py-2.5 hover:opacity-80 transition-opacity text-left"
      >
        <div className="flex items-center gap-2">
          <span style={{ color: meta.color }}>{meta.icon}</span>
          <span style={{ color: meta.color, fontSize: "12px", fontWeight: 600, fontFamily: "DM Mono, monospace" }}>
            {call.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Status */}
          {call.status === "pending" && (
            <span style={{
              fontSize: "10px",
              fontFamily: "DM Mono, monospace",
              color: "var(--amber)",
              background: "rgba(251, 191, 36, 0.1)",
              padding: "2px 6px",
              borderRadius: 4,
              border: "1px solid rgba(251, 191, 36, 0.2)",
            }}>
              pending
            </span>
          )}
          {call.status === "success" && (
            <span style={{
              fontSize: "10px",
              fontFamily: "DM Mono, monospace",
              color: "var(--green)",
              background: "rgba(74, 222, 128, 0.08)",
              padding: "2px 6px",
              borderRadius: 4,
              border: "1px solid rgba(74, 222, 128, 0.2)",
            }}>
              success
            </span>
          )}
          {call.status === "error" && (
            <span style={{
              fontSize: "10px",
              fontFamily: "DM Mono, monospace",
              color: "var(--red)",
              background: "rgba(248, 113, 113, 0.08)",
              padding: "2px 6px",
              borderRadius: 4,
              border: "1px solid rgba(248, 113, 113, 0.2)",
            }}>
              error
            </span>
          )}
          <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>
            {call.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            style={{
              color: "var(--text-muted)",
              transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s",
            }}
          >
            <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </button>

      {/* Body */}
      {expanded === true && (
        <div style={{ borderTop: "1px solid var(--border-subtle)", padding: "10px 12px" }}>
          {/* Args */}
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <div style={{ marginBottom: 8 }}>
            <p style={{ fontSize: "10px", color: "var(--text-muted)", fontFamily: "DM Mono, monospace", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Arguments
            </p>
            <div
              style={{
                background: "var(--bg)",
                borderRadius: 6,
                padding: "8px 10px",
                fontSize: "11px",
                fontFamily: "DM Mono, monospace",
                lineHeight: 1.7,
              }}
            >
              {Object.entries(call.args).map(([k, v]) => (
                <div key={k}>
                  <span style={{ color: "var(--text-muted)" }}>{k}: </span>
                  <ArgValue value={v} />
                </div>
              ))}
            </div>
          </div>

          {/* Result */}
          {call.result && (
            <div>
              <p style={{ fontSize: "10px", color: "var(--text-muted)", fontFamily: "DM Mono, monospace", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Result
              </p>
              <div
                style={{
                  background: "var(--bg)",
                  borderRadius: 6,
                  padding: "8px 10px",
                  fontSize: "11px",
                  fontFamily: "DM Mono, monospace",
                  color: call.status === "success" ? "var(--green)" : "var(--red)",
                  lineHeight: 1.6,
                }}
              >
                {resultData?.message as string || JSON.stringify(call.result, null, 2)}
                {resultData?.note_id && (
                  <div style={{ color: "var(--text-muted)", marginTop: 4 }}>
                    id: {resultData.note_id as string}
                  </div>
                )}
                {resultData?.task_id && (
                  <div style={{ color: "var(--text-muted)", marginTop: 4 }}>
                    id: {resultData.task_id as string}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ActionFeed({ toolCalls }: ActionFeedProps) {
  if (toolCalls.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full"
        style={{ minHeight: 200, color: "var(--text-muted)", gap: 8 }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <path d="M9 9h6M9 13h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <p style={{ fontSize: "12px", fontFamily: "DM Mono, monospace", textAlign: "center" }}>
          Agent actions will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {[...toolCalls].reverse().map((call) => (
        <ToolCallCard key={call.id} call={call} />
      ))}
    </div>
  );
}
