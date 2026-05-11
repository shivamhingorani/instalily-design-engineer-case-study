"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Message, MessageContent } from "@/components/ai-elements/message";
import { Transcription, TranscriptionSegment } from "@/components/ai-elements/transcription";

export interface TranscriptEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
  isFinal: boolean;
  timestamp: Date;
}

interface TranscriptPaneProps {
  entries: TranscriptEntry[];
  onEdit: (id: string, newText: string) => void;
  aiTyping?: boolean;
}

function formatTime(d: Date) {
  let h = d.getHours(), m = d.getMinutes();
  const ap = h >= 12 ? "PM" : "AM";
  h = ((h + 11) % 12) + 1;
  return `${h}:${String(m).padStart(2, "0")} ${ap}`;
}

function formatDateChip(d: Date): string {
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
  return `${date} · ${formatTime(d)}`;
}

const ONE_HOUR_MS = 60 * 60 * 1000;

function DateChip({ label }: { label: string }) {
  return (
    <div style={{
      alignSelf: "center", padding: "4px 10px", borderRadius: 999,
      background: "var(--vr-surface-alt)", color: "var(--vr-text4)",
      fontSize: 11, fontWeight: 500, letterSpacing: 0.4, lineHeight: 1,
      margin: "4px 0",
    }}>
      {label}
    </div>
  );
}

// Flag common speech fillers so the rep knows to review them before saving.
const FILLERS = new Set([
  "um", "uh", "uhh", "umm", "hmm", "er", "erm", "ah",
]);

function TranscriptBubble({
  entry,
  onEdit,
}: {
  entry: TranscriptEntry;
  onEdit: (id: string, t: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.text);
  const [justFinalized, setJustFinalized] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const wasFinalRef = useRef(entry.isFinal);
  const isUser = entry.role === "user";

  useEffect(() => {
    if (!editing) setDraft(entry.text);
  }, [entry.text, editing]);

  // Detect live → final transition and flash the bubble
  useEffect(() => {
    if (!wasFinalRef.current && entry.isFinal) {
      setJustFinalized(true);
      const t = setTimeout(() => setJustFinalized(false), 500);
      return () => clearTimeout(t);
    }
    wasFinalRef.current = entry.isFinal;
  }, [entry.isFinal]);

  useEffect(() => {
    if (editing && textareaRef.current) {
      const el = textareaRef.current;
      el.focus();
      el.style.height = "auto";
      el.style.height = el.scrollHeight + "px";
    }
  }, [editing]);

  const commit = () => {
    onEdit(entry.id, draft);
    setEditing(false);
  };

  const canEdit = isUser && entry.isFinal && !editing;

  // Build word-level segments for the AI Elements Transcription component.
  // Fake sequential timestamps let the component track "past" vs "active"
  // state; we override the muted-foreground color via className so finalized
  // words display at full opacity. Filler words receive the amber highlight.
  const transcriptionSegments = useMemo(() => {
    if (!entry.isFinal || !isUser) return [];
    return entry.text.trim().split(/\s+/).filter(Boolean).map((word, i) => ({
      text: word,
      startSecond: i,
      endSecond: i + 1,
    }));
  }, [entry.text, entry.isFinal, isUser]);

  const hasFiller = isUser && entry.isFinal &&
    entry.text.split(/\s+/).some(w => FILLERS.has(w.toLowerCase()));

  const bubbleRadius = isUser ? "20px 20px 6px 20px" : "20px 20px 20px 6px";

  return (
    // AI Elements Message handles flex alignment: is-user → ml-auto, is-assistant → left
    <Message
      from={isUser ? "user" : "assistant"}
      className="vr-fade-up max-w-[78%]"
    >
      {/* MessageContent provides the group-context CSS hooks used by AI Elements */}
      <MessageContent
        className={cn(
          // Override AI Elements bg-secondary/text-foreground defaults with VR tokens
          isUser
            ? "bg-[var(--vr-user-bubble-bg)] text-[var(--vr-user-bubble-fg)] shadow-[inset_0_0_0_1px_var(--vr-user-bubble-edge)]"
            : "bg-[var(--vr-ai-bubble-bg)] text-[var(--vr-ai-bubble-fg)]",
          "p-[10px_14px] text-[15.5px] font-normal leading-[1.42] tracking-[-0.01em]",
          "w-fit max-w-full",
          justFinalized && "vr-bubble-finalize",
          canEdit && "cursor-text",
        )}
        style={{
          borderRadius: bubbleRadius,
          opacity: entry.isFinal ? 1 : 0.75,
          transition: "opacity 0.2s ease",
        }}
        onClick={canEdit ? () => setEditing(true) : undefined}
      >
        {editing ? (
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || !e.shiftKey)) {
                e.preventDefault();
                commit();
              }
              if (e.key === "Escape") {
                setDraft(entry.text);
                setEditing(false);
              }
            }}
            style={{
              width: "100%", minWidth: 240, minHeight: 48, resize: "vertical",
              background: "transparent", border: "none", outline: "none",
              color: "inherit", font: "inherit", padding: 0,
            }}
          />
        ) : entry.isFinal && isUser ? (
          // AI Elements Transcription renders each word as a TranscriptionSegment
          // button. Setting currentTime past all segments marks them as "past";
          // our className overrides twMerge the muted color back to full opacity.
          // Filler words additionally receive the amber dotted-underline class.
          <Transcription
            segments={transcriptionSegments}
            currentTime={transcriptionSegments.length + 1}
            className="text-[15.5px] font-normal leading-[1.42] tracking-[-0.01em] gap-[3px]"
          >
            {(segment, index) => (
              <TranscriptionSegment
                key={index}
                segment={segment}
                index={index}
                className={cn(
                  "text-[var(--vr-user-bubble-fg)]",
                  FILLERS.has(segment.text.trim().toLowerCase()) && "vr-filler"
                )}
              />
            )}
          </Transcription>
        ) : entry.isFinal ? (
          entry.text
        ) : (
          // Streaming: raw text + blinking cursor indicator
          <>
            {entry.text || <span style={{ opacity: 0.5 }}>transcribing</span>}
            <span
              aria-hidden
              style={{
                display: "inline-block",
                width: 1.5, height: "0.9em",
                background: "currentColor",
                marginLeft: 2, verticalAlign: "text-bottom",
                animation: "vr-cursor 1s step-end infinite",
              }}
            />
          </>
        )}
      </MessageContent>

      {/* Meta row — user messages only */}
      {isUser && (
        <div style={{
          fontSize: 11, fontWeight: 400, lineHeight: 1,
          color: "var(--vr-text4)",
          display: "flex", gap: 6, alignItems: "center", paddingInline: 4,
        }}>
          {!entry.isFinal && (
            <span style={{
              fontSize: 9, fontWeight: 700, letterSpacing: 0.5, lineHeight: 1,
              color: "var(--vr-amber)",
              background: "rgba(255,159,10,0.12)",
              padding: "2px 5px", borderRadius: 999,
              animation: "vr-pulse 1.4s ease-in-out infinite",
            }}>LIVE</span>
          )}

          {canEdit && (
            <span style={{ opacity: 0.6 }}>· Tap to edit</span>
          )}

          {hasFiller && !editing && (
            <span style={{ opacity: 0.6, color: "var(--vr-amber)" }}>· fillers highlighted</span>
          )}
        </div>
      )}
    </Message>
  );
}

export function TranscriptPane({ entries, onEdit, aiTyping }: TranscriptPaneProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries, aiTyping]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {entries.length === 0 && !aiTyping && (
        <div style={{
          padding: 24, borderRadius: 12, background: "var(--vr-surface)",
          fontSize: 13, lineHeight: 1.5, color: "var(--vr-text4)", textAlign: "center",
        }}>
          Transcript appears here as you speak. Tap any message to edit.
        </div>
      )}

      {entries.map((entry, i) => {
        const prev = entries[i - 1];
        const showChip = i === 0 ||
          (entry.timestamp.getTime() - prev.timestamp.getTime() > ONE_HOUR_MS);
        return (
          <React.Fragment key={entry.id}>
            {showChip && <DateChip label={formatDateChip(entry.timestamp)} />}
            <TranscriptBubble entry={entry} onEdit={onEdit} />
          </React.Fragment>
        );
      })}

      {/* AI typing indicator — only while no text is streaming yet */}
      {aiTyping && (
        <div style={{
          alignSelf: "flex-start",
          display: "flex", gap: 4, padding: "10px 14px",
          background: "var(--vr-ai-bubble-bg)",
          borderRadius: "20px 20px 20px 6px",
        }}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "var(--vr-text4)",
                animation: `vr-dots 1.2s ${i * 0.15}s ease-in-out infinite`,
                display: "inline-block",
              }}
            />
          ))}
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
