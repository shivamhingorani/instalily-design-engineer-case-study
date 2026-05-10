"use client";

import React, { useState } from "react";
import { VoiceOrb } from "./components/VoiceOrb";
import { ActionFeed } from "./components/ActionFeed";
import { TranscriptPane } from "./components/TranscriptPane";
import { useRealtimeSession } from "./hooks/useRealtimeSession";

type Tab = "transcript" | "actions";

export default function Home() {
  const {
    status,
    toolCalls,
    transcriptEntries,
    startSession,
    stopSession,
    editTranscript,
    audioLevel,
    errorMessage,
  } = useRealtimeSession();

  const [mobileTab, setMobileTab] = useState<Tab>("transcript");

  const isActive = status === "connected" || status === "listening" || status === "speaking";

  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg)",
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: "0 24px",
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid var(--border-subtle)",
          position: "sticky",
          top: 0,
          background: "rgba(12,12,15,0.9)",
          backdropFilter: "blur(12px)",
          zIndex: 50,
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: "radial-gradient(circle at 35% 35%, #8aaeff, #4d72ff)",
              boxShadow: "0 0 16px rgba(108,142,255,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <rect x="9" y="2" width="6" height="13" rx="3" fill="white" />
              <path d="M5 10v2a7 7 0 0 0 14 0v-2" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <span
            style={{
              fontSize: "15px",
              fontWeight: 600,
              color: "var(--text-primary)",
              letterSpacing: "-0.01em",
            }}
          >
            VoiceRep
          </span>
          <span
            style={{
              fontSize: "10px",
              fontFamily: "DM Mono, monospace",
              color: "var(--accent)",
              background: "var(--accent-dim)",
              padding: "2px 7px",
              borderRadius: 4,
              border: "1px solid rgba(108,142,255,0.2)",
              letterSpacing: "0.04em",
            }}
          >
            BETA
          </span>
        </div>

        {/* Session info */}
        <div className="flex items-center gap-3">
          {isActive && (
            <div
              className="hidden sm:flex items-center gap-2 animate-fade-in-up"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "4px 10px",
                fontSize: "11px",
                fontFamily: "DM Mono, monospace",
                color: "var(--text-secondary)",
              }}
            >
              <span style={{ color: "var(--green)", fontSize: "10px" }}>●</span>
              {toolCalls.length} action{toolCalls.length !== 1 ? "s" : ""} ·{" "}
              {transcriptEntries.length} turn{transcriptEntries.length !== 1 ? "s" : ""}
            </div>
          )}
          {errorMessage && (
            <div
              style={{
                fontSize: "11px",
                fontFamily: "DM Mono, monospace",
                color: "var(--red)",
                background: "rgba(248,113,113,0.08)",
                border: "1px solid rgba(248,113,113,0.2)",
                borderRadius: 6,
                padding: "4px 10px",
                maxWidth: 260,
              }}
            >
              {errorMessage}
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main
        style={{
          flex: 1,
          display: "flex",
          overflow: "hidden",
        }}
      >
        {/* === DESKTOP LAYOUT === */}
        <div
          className="hidden md:flex"
          style={{ flex: 1, overflow: "hidden" }}
        >
          {/* Left panel — Voice orb + Transcript */}
          <div
            style={{
              width: "55%",
              display: "flex",
              flexDirection: "column",
              borderRight: "1px solid var(--border-subtle)",
              overflow: "hidden",
            }}
          >
            {/* Orb area */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "48px 32px 32px",
                borderBottom: "1px solid var(--border-subtle)",
                gap: 20,
                background: "radial-gradient(ellipse at 50% 0%, rgba(108,142,255,0.05) 0%, transparent 60%)",
              }}
            >
              <VoiceOrb
                status={status}
                onStart={startSession}
                onStop={stopSession}
                audioLevel={audioLevel}
              />

              {/* Quick prompts */}
              {!isActive && (
                <div className="flex flex-wrap gap-2 justify-center animate-fade-in-up">
                  {[
                    "Log this call",
                    "Create follow-up task",
                    "Look up Acme Corp",
                    "Remind me Friday",
                  ].map((hint) => (
                    <span
                      key={hint}
                      style={{
                        fontSize: "11px",
                        fontFamily: "DM Mono, monospace",
                        color: "var(--text-muted)",
                        background: "var(--bg-surface)",
                        border: "1px solid var(--border)",
                        borderRadius: 6,
                        padding: "4px 10px",
                      }}
                    >
                      "{hint}"
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Transcript */}
            <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  padding: "12px 20px",
                  borderBottom: "1px solid var(--border-subtle)",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ color: "var(--text-muted)" }}>
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <span style={{ fontSize: "11px", fontFamily: "DM Mono, monospace", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Transcript
                </span>
                {transcriptEntries.some((e) => !e.isFinal) && (
                  <span style={{ fontSize: "9px", fontFamily: "DM Mono, monospace", color: "var(--amber)", background: "rgba(251,191,36,0.08)", padding: "1px 5px", borderRadius: 3, border: "1px solid rgba(251,191,36,0.15)" }}>
                    live
                  </span>
                )}
                <span style={{ marginLeft: "auto", fontSize: "10px", color: "var(--text-muted)", fontFamily: "DM Mono, monospace" }}>
                  tap to correct
                </span>
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
                <TranscriptPane entries={transcriptEntries} onEdit={editTranscript} />
              </div>
            </div>
          </div>

          {/* Right panel — Action feed */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "12px 20px",
                borderBottom: "1px solid var(--border-subtle)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ color: "var(--text-muted)" }}>
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span style={{ fontSize: "11px", fontFamily: "DM Mono, monospace", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Agent Actions
              </span>
              {toolCalls.filter((t) => t.status === "pending").length > 0 && (
                <span style={{ fontSize: "9px", fontFamily: "DM Mono, monospace", color: "var(--amber)", background: "rgba(251,191,36,0.08)", padding: "1px 5px", borderRadius: 3 }}>
                  {toolCalls.filter((t) => t.status === "pending").length} pending
                </span>
              )}
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px" }}>
              <ActionFeed toolCalls={toolCalls} />
            </div>
          </div>
        </div>

        {/* === MOBILE LAYOUT === */}
        <div
          className="flex md:hidden"
          style={{ flex: 1, flexDirection: "column", overflow: "hidden" }}
        >
          {/* Orb */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "32px 24px 24px",
              borderBottom: "1px solid var(--border-subtle)",
              background: "radial-gradient(ellipse at 50% 0%, rgba(108,142,255,0.05) 0%, transparent 60%)",
            }}
          >
            <VoiceOrb
              status={status}
              onStart={startSession}
              onStop={stopSession}
              audioLevel={audioLevel}
            />
          </div>

          {/* Mobile tabs */}
          <div
            style={{
              display: "flex",
              borderBottom: "1px solid var(--border-subtle)",
            }}
          >
            {(["transcript", "actions"] as Tab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setMobileTab(tab)}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  fontSize: "11px",
                  fontFamily: "DM Mono, monospace",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: mobileTab === tab ? "var(--accent)" : "var(--text-muted)",
                  background: "transparent",
                  border: "none",
                  borderBottom: mobileTab === tab ? "2px solid var(--accent)" : "2px solid transparent",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                {tab === "actions" && toolCalls.filter((t) => t.status === "pending").length > 0 && (
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: "var(--amber)",
                    }}
                  />
                )}
                {tab}
                {tab === "actions" && toolCalls.length > 0 && (
                  <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>({toolCalls.length})</span>
                )}
              </button>
            ))}
          </div>

          {/* Mobile tab content */}
          <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
            {mobileTab === "transcript" ? (
              <TranscriptPane entries={transcriptEntries} onEdit={editTranscript} />
            ) : (
              <ActionFeed toolCalls={toolCalls} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
