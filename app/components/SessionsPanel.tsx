"use client";

import React, { useState } from "react";
import type { SavedSession } from "../hooks/useSessionHistory";

interface SessionsPanelProps {
  open: boolean;
  sessions: SavedSession[];
  onRestore: (session: SavedSession) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

function formatSessionDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayMs = 86_400_000;
  const diff = todayStart.getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

  let h = d.getHours(), m = d.getMinutes();
  const ap = h >= 12 ? "PM" : "AM";
  h = ((h + 11) % 12) + 1;
  const time = `${h}:${String(m).padStart(2, "0")} ${ap}`;

  if (diff === 0) return `Today, ${time}`;
  if (diff === dayMs) return `Yesterday, ${time}`;
  if (diff < 7 * dayMs) {
    const day = d.toLocaleDateString("en-US", { weekday: "short" });
    return `${day}, ${time}`;
  }
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + `, ${time}`;
}

function SessionCard({
  session,
  editMode,
  onRestore,
  onDelete,
}: {
  session: SavedSession;
  editMode: boolean;
  onRestore: () => void;
  onDelete: () => void;
}) {
  const [hovering, setHovering] = useState(false);

  const msgCount = session.transcriptEntries.length;
  const preview = session.transcriptEntries.find(e => e.role === "user")?.text ?? "";
  const truncated = preview.length > 72 ? preview.slice(0, 72) + "…" : preview;

  return (
    <div
      role={editMode ? undefined : "button"}
      tabIndex={editMode ? undefined : 0}
      onClick={editMode ? undefined : onRestore}
      onKeyDown={editMode ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") onRestore(); }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      style={{
        position: "relative",
        padding: "11px 14px",
        paddingLeft: editMode ? 10 : 14,
        borderRadius: 12,
        background: hovering && !editMode ? "var(--vr-surface-alt)" : "transparent",
        cursor: editMode ? "default" : "pointer",
        transition: "background .14s ease",
        display: "flex", alignItems: "flex-start", gap: 8,
        userSelect: "none",
      }}
    >
      {/* Edit-mode delete button */}
      {editMode && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          aria-label="Delete session"
          style={{
            flexShrink: 0, marginTop: 1,
            width: 20, height: 20, borderRadius: "50%",
            appearance: "none", border: "none",
            background: "var(--vr-red)",
            color: "#fff",
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 10, lineHeight: 1, fontWeight: 700,
          }}
        >✕</button>
      )}

      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 5 }}>
        {/* Company + date row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
          <span style={{
            fontSize: 13, fontWeight: 600, lineHeight: 1.2,
            color: "var(--vr-text)", letterSpacing: -0.1,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            flex: 1, minWidth: 0,
          }}>
            {session.callContext?.company ?? "No context"}
          </span>
          <span style={{
            fontSize: 10.5, fontWeight: 400, lineHeight: 1,
            color: "var(--vr-text4)", flexShrink: 0,
          }}>
            {formatSessionDate(session.startedAt)}
          </span>
        </div>

        {/* Chips */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{
            fontSize: 10, fontWeight: 600, lineHeight: 1,
            color: "var(--vr-text4)",
            background: "var(--vr-surface-alt2)",
            padding: "2px 6px", borderRadius: 99,
          }}>
            {msgCount} {msgCount === 1 ? "msg" : "msgs"}
          </span>
          {(session.toolCalls.length + session.userActions.length) > 0 && (
            <span style={{
              fontSize: 10, fontWeight: 600, lineHeight: 1,
              color: "var(--vr-blue)",
              background: "var(--vr-chip-bg)",
              padding: "2px 6px", borderRadius: 99,
            }}>
              {session.toolCalls.length + session.userActions.length} actions
            </span>
          )}
        </div>

        {/* Preview */}
        {truncated && (
          <span style={{
            fontSize: 11.5, fontWeight: 400, lineHeight: 1.4,
            color: "var(--vr-text4)",
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          } as React.CSSProperties}>
            {truncated}
          </span>
        )}
      </div>
    </div>
  );
}

function PanelContent({
  sessions, onRestore, onDelete, onClearAll, onClose,
}: Omit<SessionsPanelProps, "open">) {
  const [editMode, setEditMode] = useState(false);

  return (
    <>
      {/* Panel header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 14px 10px",
        borderBottom: "1px solid var(--vr-hairline-soft)",
        flexShrink: 0, gap: 6,
      }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--vr-text)", letterSpacing: -0.1, flex: 1 }}>
          Sessions
        </span>
        {editMode ? (
          <>
            <button
              onClick={() => { onClearAll(); setEditMode(false); }}
              disabled={sessions.length === 0}
              style={{
                appearance: "none", border: "none",
                cursor: sessions.length === 0 ? "default" : "pointer",
                padding: "4px 8px", borderRadius: 6,
                background: sessions.length === 0 ? "var(--vr-surface-alt)" : "var(--vr-error-bg)",
                color: sessions.length === 0 ? "var(--vr-text4)" : "var(--vr-error-fg)",
                fontSize: 11.5, fontWeight: 600, lineHeight: 1,
                opacity: sessions.length === 0 ? 0.4 : 1,
              }}
            >Clear</button>
            <button
              onClick={() => setEditMode(false)}
              style={{
                appearance: "none", border: "none", cursor: "pointer",
                padding: "4px 8px", borderRadius: 6,
                background: "var(--vr-chip-bg)", color: "var(--vr-blue)",
                fontSize: 11.5, fontWeight: 600, lineHeight: 1,
              }}
            >Done</button>
          </>
        ) : (
          <button
            onClick={() => setEditMode(true)}
            disabled={sessions.length === 0}
            style={{
              appearance: "none", border: "none", cursor: sessions.length === 0 ? "default" : "pointer",
              padding: "4px 8px", borderRadius: 6,
              background: "transparent", color: sessions.length === 0 ? "var(--vr-text4)" : "var(--vr-blue)",
              fontSize: 11.5, fontWeight: 600, lineHeight: 1,
              opacity: sessions.length === 0 ? 0.4 : 1,
            }}
          >Edit</button>
        )}
      </div>

      {/* Session list */}
      <div style={{
        flex: 1, overflowY: "auto", overflowX: "hidden",
        padding: "8px 6px",
        display: "flex", flexDirection: "column",
      }}>
        {sessions.length === 0 ? (
          <div style={{
            padding: "32px 16px", textAlign: "center",
            fontSize: 12.5, lineHeight: 1.5, color: "var(--vr-text4)",
          }}>
            Past sessions appear here.
          </div>
        ) : (
          sessions.map((session, i) => (
            <React.Fragment key={session.id}>
              {i > 0 && (
                <div style={{ height: 1, background: "var(--vr-hairline-soft)", marginInline: 8 }} />
              )}
              <SessionCard
                session={session}
                editMode={editMode}
                onRestore={() => onRestore(session)}
                onDelete={() => onDelete(session.id)}
              />
            </React.Fragment>
          ))
        )}
      </div>
    </>
  );
}

export function SessionsPanel({ open, sessions, onRestore, onDelete, onClearAll, onClose }: SessionsPanelProps) {
  return (
    <div style={{
      width: open ? 276 : 0,
      minWidth: open ? 276 : 0,
      flexShrink: 0,
      transition: "width .28s cubic-bezier(.4,0,.2,1), min-width .28s cubic-bezier(.4,0,.2,1)",
      overflow: "hidden",
      background: "var(--vr-surface)",
      borderRight: open ? "1px solid var(--vr-hairline)" : "none",
      display: "flex", flexDirection: "column",
      zIndex: 20,
    }}>
      <PanelContent
        sessions={sessions}
        onRestore={onRestore}
        onDelete={onDelete}
        onClearAll={onClearAll}
        onClose={onClose}
      />
    </div>
  );
}

/** Full-screen overlay variant used on mobile */
export function SessionsPanelOverlay({ open, sessions, onRestore, onDelete, onClearAll, onClose }: SessionsPanelProps) {
  if (!open) return null;
  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, zIndex: 40,
          background: "rgba(0,0,0,0.35)",
          backdropFilter: "blur(2px)",
        }}
      />
      <div style={{
        position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 50,
        width: 300,
        background: "var(--vr-surface)",
        borderRight: "1px solid var(--vr-hairline)",
        display: "flex", flexDirection: "column",
        boxShadow: "4px 0 24px rgba(0,0,0,0.14)",
      }}>
        <PanelContent
          sessions={sessions}
          onRestore={(s) => { onRestore(s); onClose(); }}
          onDelete={onDelete}
          onClearAll={() => { onClearAll(); }}
          onClose={onClose}
        />
      </div>
    </>
  );
}
