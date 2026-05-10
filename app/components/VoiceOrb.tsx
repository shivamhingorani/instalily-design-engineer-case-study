"use client";

import React from "react";

type SessionStatus = "idle" | "connecting" | "connected" | "listening" | "speaking" | "error";

interface VoiceOrbProps {
  status: SessionStatus;
  onStart: () => void;
  onStop: () => void;
  audioLevel?: number;
}

export function VoiceOrb({ status, onStart, onStop, audioLevel = 0 }: VoiceOrbProps) {
  const isActive = status === "connected" || status === "listening" || status === "speaking";
  const isListening = status === "listening";
  const isSpeaking = status === "speaking";
  const isConnecting = status === "connecting";

  const scale = isListening ? 1 + audioLevel * 0.3 : 1;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Orb container */}
      <div className="relative flex items-center justify-center" style={{ width: 160, height: 160 }}>
        {/* Outer pulse rings — only when listening */}
        {isListening && (
          <>
            <div
              className="absolute rounded-full"
              style={{
                width: 160,
                height: 160,
                border: "1px solid rgba(108, 142, 255, 0.3)",
                animation: "pulse-ring 2s ease-out infinite",
              }}
            />
            <div
              className="absolute rounded-full"
              style={{
                width: 160,
                height: 160,
                border: "1px solid rgba(108, 142, 255, 0.2)",
                animation: "pulse-ring 2s ease-out infinite 0.6s",
              }}
            />
          </>
        )}

        {/* Speaking rings */}
        {isSpeaking && (
          <>
            <div
              className="absolute rounded-full"
              style={{
                width: 160,
                height: 160,
                border: "1px solid rgba(74, 222, 128, 0.3)",
                animation: "pulse-ring 1.5s ease-out infinite",
              }}
            />
            <div
              className="absolute rounded-full"
              style={{
                width: 160,
                height: 160,
                border: "1px solid rgba(74, 222, 128, 0.15)",
                animation: "pulse-ring 1.5s ease-out infinite 0.4s",
              }}
            />
          </>
        )}

        {/* Main orb button */}
        <button
          onClick={isActive ? onStop : onStart}
          disabled={isConnecting}
          className="relative rounded-full cursor-pointer transition-all duration-300 focus:outline-none"
          style={{
            width: 120,
            height: 120,
            transform: `scale(${scale})`,
            background: isListening
              ? "radial-gradient(circle at 40% 35%, #ff7575, #ff3333)"
              : isSpeaking
              ? "radial-gradient(circle at 40% 35%, #6feda0, #22c55e)"
              : isActive
              ? "radial-gradient(circle at 40% 35%, #8aaeff, #4d72ff)"
              : isConnecting
              ? "radial-gradient(circle at 40% 35%, #555570, #33334a)"
              : "radial-gradient(circle at 40% 35%, #3a3a55, #1e1e30)",
            boxShadow: isListening
              ? "0 0 40px rgba(255, 87, 87, 0.4), 0 0 80px rgba(255, 87, 87, 0.15), inset 0 1px 0 rgba(255,255,255,0.15)"
              : isSpeaking
              ? "0 0 40px rgba(74, 222, 128, 0.35), 0 0 80px rgba(74, 222, 128, 0.12), inset 0 1px 0 rgba(255,255,255,0.15)"
              : isActive
              ? "0 0 40px rgba(108, 142, 255, 0.3), 0 0 80px rgba(108, 142, 255, 0.1), inset 0 1px 0 rgba(255,255,255,0.12)"
              : "0 0 20px rgba(108, 142, 255, 0.1), inset 0 1px 0 rgba(255,255,255,0.05)",
            transition: "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          {/* Inner specular highlight */}
          <div
            className="absolute rounded-full pointer-events-none"
            style={{
              width: "50%",
              height: "35%",
              top: "12%",
              left: "18%",
              background: "radial-gradient(ellipse, rgba(255,255,255,0.25) 0%, transparent 70%)",
            }}
          />

          {/* Icon */}
          <div className="flex items-center justify-center w-full h-full">
            {isConnecting ? (
              <svg className="animate-spin-slow" width="32" height="32" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
                <path d="M12 3a9 9 0 0 1 9 9" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : isListening ? (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <rect x="9" y="2" width="6" height="13" rx="3" fill="white" />
                <path d="M5 10v2a7 7 0 0 0 14 0v-2" stroke="white" strokeWidth="2" strokeLinecap="round" />
                <line x1="12" y1="19" x2="12" y2="22" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : isSpeaking ? (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M12 3v18M8 6v12M4 9v6M16 6v12M20 9v6" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            ) : isActive ? (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <rect x="9" y="2" width="6" height="13" rx="3" fill="rgba(255,255,255,0.7)" />
                <path d="M5 10v2a7 7 0 0 0 14 0v-2" stroke="rgba(255,255,255,0.7)" strokeWidth="2" strokeLinecap="round" />
                <line x1="12" y1="19" x2="12" y2="22" stroke="rgba(255,255,255,0.7)" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <rect x="9" y="2" width="6" height="13" rx="3" fill="rgba(255,255,255,0.5)" />
                <path d="M5 10v2a7 7 0 0 0 14 0v-2" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" />
                <line x1="12" y1="19" x2="12" y2="22" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
          </div>
        </button>
      </div>

      {/* Status label */}
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2">
          <div
            className={`status-dot ${isListening ? "recording" : ""}`}
            style={{
              background: isListening
                ? "var(--recording)"
                : isSpeaking
                ? "var(--green)"
                : isActive
                ? "var(--accent)"
                : isConnecting
                ? "var(--text-muted)"
                : "var(--border)",
              boxShadow: isListening
                ? "0 0 8px var(--recording)"
                : isSpeaking
                ? "0 0 8px var(--green)"
                : isActive
                ? "0 0 6px var(--accent)"
                : "none",
            }}
          />
          <span
            className="text-sm font-medium tracking-wide"
            style={{
              color: isListening
                ? "var(--recording)"
                : isSpeaking
                ? "var(--green)"
                : isActive
                ? "var(--accent)"
                : "var(--text-muted)",
              fontFamily: "DM Mono, monospace",
              fontSize: "11px",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {isConnecting
              ? "Connecting..."
              : isListening
              ? "Listening"
              : isSpeaking
              ? "Speaking"
              : isActive
              ? "Ready — speak freely"
              : status === "error"
              ? "Connection error"
              : "Tap to start session"}
          </span>
        </div>
        {isActive && (
          <span style={{ color: "var(--text-muted)", fontSize: "11px" }}>
            {isActive ? "Tap orb to end session" : ""}
          </span>
        )}
      </div>
    </div>
  );
}
