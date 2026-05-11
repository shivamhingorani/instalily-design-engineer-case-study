"use client";

import React from "react";
import { StatusPill } from "./StatusPill";
import { QuickActionName } from "./QuickActions";

export interface UserAction {
  id: string;
  name: QuickActionName;
  status: "draft" | "pending" | "success" | "error";
  args: Record<string, unknown>;
  t: string;
  result: string | null;
  details: [string, string][] | null;
}

interface EditableActionCardProps {
  action: UserAction;
  onChange: (args: Record<string, unknown>) => void;
  onRun: () => void;
  onRemove: () => void;
}

type FieldDef = {
  key: string;
  label: string;
  type: "text" | "textarea" | "select" | "chips";
  placeholder?: string;
  options?: string[];
};

const TEMPLATES: Record<
  QuickActionName,
  {
    glyph: string;
    title: string;
    runLabel: string;
    defaults: Record<string, unknown>;
    fields: FieldDef[];
  }
> = {
  search_context: {
    glyph: "⌕",
    title: "Search customer & context",
    runLabel: "Search",
    defaults: { query: "Acme Industries — recent activity, contracts, open opps" },
    fields: [
      { key: "query", label: "Query", type: "text", placeholder: "Account, contact, opportunity…" },
    ],
  },
  create_task: {
    glyph: "✓",
    title: "New follow-up task",
    runLabel: "Create task",
    defaults: {
      title: "Send multi-site pricing one-pager to Jane",
      due: "Tue May 19, 2026 · 9:00 AM",
      owner: "You",
      priority: "High",
      related: "Acme Industries",
    },
    fields: [
      { key: "title",    label: "Title",    type: "text" },
      { key: "due",      label: "Due",      type: "text", placeholder: "Tue May 19, 2026" },
      { key: "owner",    label: "Owner",    type: "text" },
      { key: "priority", label: "Priority", type: "select", options: ["Low", "Medium", "High"] },
      { key: "related",  label: "Related",  type: "text" },
    ],
  },
  save_note: {
    glyph: "✎",
    title: "Save structured call note",
    runLabel: "Save to CRM",
    defaults: {
      account: "Acme Industries",
      contact: "Jane Cooper",
      summary: "Q3 expansion to 3 sites; budget approved. Jane is pushing internally for a multi-year deal — wants pricing one-pager and a multi-site demo.",
      next_step: "Demo Tue May 19, 10:00 AM PT",
      tags: ["expansion", "q3", "multi-year"],
    },
    fields: [
      { key: "account",   label: "Account",   type: "text" },
      { key: "contact",   label: "Contact",   type: "text" },
      { key: "summary",   label: "Summary",   type: "textarea" },
      { key: "next_step", label: "Next step", type: "text" },
      { key: "tags",      label: "Tags",      type: "chips" },
    ],
  },
};

const inputBase: React.CSSProperties = {
  width: "100%", boxSizing: "border-box",
  background: "var(--vr-arg-chip-bg)", color: "var(--vr-text)",
  border: "none", outline: "none",
  padding: "6px 9px", borderRadius: 7,
  fontSize: 12.5, fontWeight: 500, lineHeight: 1.45,
  fontFamily: '"SF Mono", "JetBrains Mono", Menlo, ui-monospace, monospace',
  boxShadow: "inset 0 0 0 1px var(--vr-hairline-soft)",
};

export function EditableActionCard({ action, onChange, onRun, onRemove }: EditableActionCardProps) {
  const tpl = TEMPLATES[action.name];
  const editable = action.status === "draft";
  const running = action.status === "pending";

  const setField = (k: string, v: unknown) => onChange({ ...action.args, [k]: v });

  return (
    <div
      className="vr-fade-up"
      style={{
        background: "var(--vr-surface)", borderRadius: 14,
        boxShadow: "var(--vr-card-shadow)", overflow: "hidden",
        outline: editable ? "1.5px solid var(--vr-blue-tint-edge)" : "none",
        outlineOffset: -1.5,
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px" }}>
        <span style={{
          width: 26, height: 26, borderRadius: 7, flexShrink: 0,
          background: "var(--vr-surface-alt)",
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          color: "var(--vr-blue)", fontSize: 14, fontWeight: 600, lineHeight: 1,
        }}>{tpl.glyph}</span>
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.2, color: "var(--vr-text)", letterSpacing: "-0.01em" }}>
            {tpl.title}
          </span>
          <span style={{ fontSize: 11.5, fontWeight: 400, lineHeight: 1.2, color: "var(--vr-text4)" }}>
            {action.t}
          </span>
        </span>
        <StatusPill status={editable || running ? "pending" : action.status as "success" | "error"} />
      </div>

      {/* Body */}
      <div style={{
        borderTop: "1px solid var(--vr-hairline-soft)",
        padding: "10px 14px 14px",
        display: "flex", flexDirection: "column", gap: 10,
      }}>
        {/* Fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 0 }}>
          {tpl.fields.map((f) => {
            const v = action.args[f.key];
            return (
              <div
                key={f.key}
                style={{
                  display: "flex", gap: 10,
                  alignItems: f.type === "textarea" ? "flex-start" : "baseline",
                }}
              >
                <span style={{
                  fontSize: 11.5, fontWeight: 500, lineHeight: 1.6,
                  color: "var(--vr-text4)", minWidth: 78, flexShrink: 0, letterSpacing: 0.05,
                }}>{f.label}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  {!editable ? (
                    <span style={{
                      fontSize: 12, fontWeight: 500, lineHeight: 1.5,
                      fontFamily: '"SF Mono", "JetBrains Mono", Menlo, ui-monospace, monospace',
                      color: "var(--vr-text)",
                      background: "var(--vr-arg-chip-bg)", padding: "2px 7px", borderRadius: 6,
                      wordBreak: "break-word", display: "inline-block",
                    }}>
                      {Array.isArray(v) ? (v as string[]).join(", ") : String(v ?? "")}
                    </span>
                  ) : f.type === "textarea" ? (
                    <textarea
                      rows={3}
                      value={String(v ?? "")}
                      onChange={(e) => setField(f.key, e.target.value)}
                      placeholder={f.placeholder}
                      style={{ ...inputBase, resize: "vertical" }}
                    />
                  ) : f.type === "select" ? (
                    <select
                      value={String(v ?? "")}
                      onChange={(e) => setField(f.key, e.target.value)}
                      style={inputBase}
                    >
                      {f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : f.type === "chips" ? (
                    <input
                      type="text"
                      value={Array.isArray(v) ? (v as string[]).join(", ") : String(v ?? "")}
                      onChange={(e) =>
                        setField(f.key, e.target.value.split(",").map((s) => s.trim()).filter(Boolean))
                      }
                      placeholder={f.placeholder ?? "comma, separated"}
                      style={inputBase}
                    />
                  ) : (
                    <input
                      type="text"
                      value={String(v ?? "")}
                      onChange={(e) => setField(f.key, e.target.value)}
                      placeholder={f.placeholder}
                      style={inputBase}
                    />
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {/* Result */}
        {action.status !== "draft" && action.result && (
          <div style={{
            fontSize: 12.5, fontWeight: 400, lineHeight: 1.4,
            color: "var(--vr-success-fg)", background: "var(--vr-success-bg)",
            padding: "8px 10px", borderRadius: 8,
            display: "flex", gap: 8, alignItems: "flex-start",
          }}>
            <span style={{ color: "var(--vr-green)", fontWeight: 700, fontSize: 12 }}>✓</span>
            <span>{action.result}</span>
          </div>
        )}

        {/* Details grid */}
        {action.details && (
          <div style={{
            display: "flex", flexDirection: "column", gap: 4,
            padding: "8px 10px", borderRadius: 8, background: "var(--vr-surface-alt)",
          }}>
            {action.details.map(([k, v]) => (
              <div key={k} style={{ display: "flex", gap: 8, fontSize: 12, lineHeight: 1.45 }}>
                <span style={{ color: "var(--vr-text4)", minWidth: 76, flexShrink: 0 }}>{k}</span>
                <span style={{ color: "var(--vr-text)" }}>{v}</span>
              </div>
            ))}
          </div>
        )}

        {/* Running spinner */}
        {running && (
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
            Running…
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", paddingTop: 2 }}>
          {editable ? (
            <>
              <button
                onClick={onRemove}
                style={{
                  appearance: "none", border: "none", background: "none",
                  cursor: "pointer", padding: "6px 12px", borderRadius: 999,
                  color: "var(--vr-text3)", fontSize: 12, fontWeight: 600, lineHeight: 1,
                }}
              >Cancel</button>
              <button
                onClick={onRun}
                style={{
                  appearance: "none", border: "none",
                  cursor: "pointer", padding: "6px 14px", borderRadius: 999,
                  background: "var(--vr-blue)", color: "#fff",
                  fontSize: 12, fontWeight: 600, lineHeight: 1,
                  boxShadow: "var(--vr-end-btn-shadow)",
                }}
              >{tpl.runLabel}</button>
            </>
          ) : (
            <button
              onClick={onRemove}
              style={{
                appearance: "none", border: "none", background: "none",
                cursor: "pointer", padding: "6px 12px", borderRadius: 999,
                color: "var(--vr-text3)", fontSize: 12, fontWeight: 600, lineHeight: 1,
              }}
            >Dismiss</button>
          )}
        </div>
      </div>
    </div>
  );
}

export { TEMPLATES as ACTION_TEMPLATES };
