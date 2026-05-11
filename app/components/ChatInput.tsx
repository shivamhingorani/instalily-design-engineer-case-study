"use client";

import { useRef, useState, useCallback } from "react";
import { Button } from "./ui/button";

interface ChatInputProps {
  onSend: (text: string) => void;
  isSessionActive?: boolean;
}

export function ChatInput({ onSend, isSessionActive }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const resize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  }, []);

  const submit = useCallback(() => {
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [value, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const placeholder = isSessionActive
    ? "Type a message…"
    : "Type a query (or start a voice session above)";

  return (
    <div style={{
      flexShrink: 0,
      padding: "8px 12px",
      borderTop: "1px solid var(--vr-hairline-soft)",
      background: "var(--vr-glass-bg)",
      backdropFilter: "blur(12px)",
      display: "flex", alignItems: "flex-end", gap: 8,
    }}>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => { setValue(e.target.value); resize(); }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={1}
        style={{
          flex: 1,
          resize: "none",
          border: "1px solid var(--vr-hairline)",
          borderRadius: 12,
          padding: "8px 12px",
          fontSize: 13,
          lineHeight: 1.5,
          fontFamily: "var(--font-dm-sans), sans-serif",
          background: "var(--vr-surface-alt)",
          color: "var(--vr-text)",
          outline: "none",
          minHeight: 36,
          maxHeight: 120,
          overflowY: "auto",
          transition: "border-color .14s ease",
        }}
        onFocus={(e) => { e.target.style.borderColor = "var(--vr-blue)"; }}
        onBlur={(e) => { e.target.style.borderColor = "var(--vr-hairline)"; }}
      />
      <Button
        size="icon"
        onClick={submit}
        disabled={!value.trim()}
        aria-label="Send message"
        style={{ flexShrink: 0, marginBottom: 0 }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M7 12V2M7 2L3 6M7 2L11 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </Button>
    </div>
  );
}
