"use client";

import { useCallback, useEffect, useState } from "react";
import type { TranscriptEntry } from "../components/TranscriptPane";
import type { ToolCall } from "../components/ActionFeed";
import type { UserAction } from "../components/EditableActionCard";

export interface SavedSession {
  id: string;
  startedAt: string;
  endedAt: string;
  callContext: { company: string; contact?: string } | null;
  // timestamps stored as ISO strings; deserialized to Date on load
  transcriptEntries: Array<Omit<TranscriptEntry, "timestamp"> & { timestamp: string }>;
  toolCalls: Array<Omit<ToolCall, "timestamp"> & { timestamp: string }>;
  userActions: UserAction[];
}

const STORAGE_KEY = "vr-sessions";
const MAX_SESSIONS = 40;

function readStorage(): SavedSession[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function useSessionHistory() {
  const [sessions, setSessions] = useState<SavedSession[]>([]);

  useEffect(() => {
    setSessions(readStorage());
  }, []);

  const save = useCallback((
    transcriptEntries: TranscriptEntry[],
    toolCalls: ToolCall[],
    userActions: UserAction[],
    callContext: { company: string; contact?: string } | null,
    startedAt: Date,
  ) => {
    if (transcriptEntries.length === 0) return;

    const session: SavedSession = {
      id: `s${Date.now()}`,
      startedAt: startedAt.toISOString(),
      endedAt: new Date().toISOString(),
      callContext,
      transcriptEntries: transcriptEntries.map(e => ({
        ...e,
        timestamp: e.timestamp.toISOString(),
      })),
      toolCalls: toolCalls.map(tc => ({
        ...tc,
        timestamp: tc.timestamp.toISOString(),
      })),
      userActions,
    };

    setSessions(prev => {
      const updated = [session, ...prev].slice(0, MAX_SESSIONS);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch { /* quota */ }
      return updated;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setSessions(prev => {
      const updated = prev.filter(s => s.id !== id);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch { /* quota */ }
      return updated;
    });
  }, []);

  /** Deserializes a saved session back to live types with real Date objects. */
  const deserialize = useCallback((session: SavedSession): {
    transcriptEntries: TranscriptEntry[];
    toolCalls: ToolCall[];
    userActions: UserAction[];
    callContext: { company: string; contact?: string } | null;
    startedAt: Date;
  } => ({
    transcriptEntries: session.transcriptEntries.map(e => ({
      ...e,
      timestamp: new Date(e.timestamp),
    })),
    toolCalls: session.toolCalls.map(tc => ({
      ...tc,
      timestamp: new Date(tc.timestamp),
    })),
    userActions: session.userActions,
    callContext: session.callContext,
    startedAt: new Date(session.startedAt),
  }), []);

  const upsert = useCallback((
    id: string,
    transcriptEntries: TranscriptEntry[],
    toolCalls: ToolCall[],
    userActions: UserAction[],
    callContext: { company: string; contact?: string } | null,
    startedAt: Date,
  ) => {
    if (transcriptEntries.length === 0) return;

    const session: SavedSession = {
      id,
      startedAt: startedAt.toISOString(),
      endedAt: new Date().toISOString(),
      callContext,
      transcriptEntries: transcriptEntries.map(e => ({
        ...e,
        timestamp: e.timestamp instanceof Date ? e.timestamp.toISOString() : e.timestamp,
      })),
      toolCalls: toolCalls.map(tc => ({
        ...tc,
        timestamp: tc.timestamp instanceof Date ? tc.timestamp.toISOString() : tc.timestamp,
      })),
      userActions,
    };

    setSessions(prev => {
      const idx = prev.findIndex(s => s.id === id);
      const updated = idx >= 0
        ? prev.map((s, i) => i === idx ? session : s)
        : [session, ...prev].slice(0, MAX_SESSIONS);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch { /* quota */ }
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => {
    setSessions([]);
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* quota */ }
  }, []);

  return { sessions, save, remove, upsert, clearAll, deserialize };
}
