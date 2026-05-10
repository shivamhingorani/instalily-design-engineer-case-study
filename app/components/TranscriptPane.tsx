"use client";

import React, { useEffect, useRef } from "react";

export interface TranscriptEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
  isFinal: boolean;
  timestamp: Date;
  words?: Array<{ word: string; confidence?: number }>;
}

interface TranscriptPaneProps {
  entries: TranscriptEntry[];
  onEdit: (id: string, newText: string) => void;
}

function TranscriptBubble({
  entry,
  onEdit,
}: {
  entry: TranscriptEntry;
  onEdit: (id: string, newText: string) => void;
}) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(entry.text);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!editing) setDraft(entry.text);
  }, [entry.text, editing]);

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [editing]);

  const isUser = entry.role === "user";

  const handleSave = () => {
    onEdit(entry.id, draft);
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Escape") {
      setDraft(entry.text);
      setEditing(false);
    }
  };

  return (
    <div
      className="animate-fade-in-up flex flex-col gap-1"
      style={{ alignItems: isUser ? "flex-end" : "flex-start" }}
    >
      {/* Role label */}
      <div
        className="flex items-center gap-1.5"
        style={{ flexDirection: isUser ? "row-reverse" : "row" }}
      >
        <span
          style={{
            fontSize: "10px",
            fontFamily: "DM Mono, monospace",
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          {isUser ? "You" : "VoiceRep"}
        </span>
        <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>
          {entry.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
        {!entry.isFinal && (
          <span
            style={{
              fontSize: "9px",
              fontFamily: "DM Mono, monospace",
              color: "var(--amber)",
              background: "rgba(251,191,36,0.08)",
              padding: "1px 5px",
              borderRadius: 3,
              border: "1px solid rgba(251,191,36,0.15)",
            }}
          >
            live
          </span>
        )}
      </div>

      {/* Bubble */}
      <div
        style={{
          maxWidth: "85%",
          position: "relative",
        }}
      >
        {editing ? (
          <div
            style={{
              background: isUser ? "rgba(108, 142, 255, 0.15)" : "var(--bg-elevated)",
              border: `1px solid ${isUser ? "rgba(108,142,255,0.4)" : "var(--border)"}`,
              borderRadius: isUser ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
              padding: "8px 12px",
            }}
          >
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                color: "var(--text-primary)",
                fontSize: "13px",
                lineHeight: 1.6,
                width: "100%",
                resize: "none",
                fontFamily: "DM Sans, sans-serif",
                minWidth: 200,
              }}
            />
            <div className="flex items-center gap-2 mt-1.5">
              <button
                onClick={handleSave}
                style={{
                  fontSize: "10px",
                  fontFamily: "DM Mono, monospace",
                  color: "var(--green)",
                  background: "rgba(74,222,128,0.08)",
                  border: "1px solid rgba(74,222,128,0.2)",
                  borderRadius: 4,
                  padding: "2px 8px",
                  cursor: "pointer",
                }}
              >
                save ↵
              </button>
              <button
                onClick={() => { setDraft(entry.text); setEditing(false); }}
                style={{
                  fontSize: "10px",
                  fontFamily: "DM Mono, monospace",
                  color: "var(--text-muted)",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: "2px 4px",
                }}
              >
                cancel
              </button>
            </div>
          </div>
        ) : (
          <div
            className="group"
            onClick={() => entry.isFinal && isUser && setEditing(true)}
            style={{
              background: isUser ? "rgba(108, 142, 255, 0.12)" : "var(--bg-elevated)",
              border: `1px solid ${isUser ? "rgba(108,142,255,0.2)" : "var(--border)"}`,
              borderRadius: isUser ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
              padding: "8px 12px",
              cursor: entry.isFinal && isUser ? "text" : "default",
              transition: "background 0.15s",
            }}
          >
            <p
              style={{
                fontSize: "13px",
                lineHeight: 1.65,
                color: entry.isFinal ? "var(--text-primary)" : "var(--text-secondary)",
                margin: 0,
                fontStyle: entry.isFinal ? "normal" : "italic",
              }}
            >
              {entry.text || (
                <span style={{ color: "var(--text-muted)" }}>
                  <span className="animate-recording-pulse">●</span> transcribing...
                </span>
              )}
            </p>
            {/* Edit hint */}
            {entry.isFinal && isUser && (
              <span
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                style={{
                  fontSize: "10px",
                  color: "var(--text-muted)",
                  fontFamily: "DM Mono, monospace",
                  display: "block",
                  marginTop: 4,
                }}
              >
                click to edit
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function TranscriptPane({ entries, onEdit }: TranscriptPaneProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries]);

  if (entries.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center h-full"
        style={{ minHeight: 200, color: "var(--text-muted)", gap: 8 }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path
            d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <p style={{ fontSize: "12px", fontFamily: "DM Mono, monospace", textAlign: "center" }}>
          Start speaking to see transcript
        </p>
        <p style={{ fontSize: "11px", color: "var(--text-muted)", textAlign: "center", maxWidth: 200 }}>
          Your words will appear here in real-time. Tap any line to correct a mishearing.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 px-1">
      {entries.map((entry) => (
        <TranscriptBubble key={entry.id} entry={entry} onEdit={onEdit} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
