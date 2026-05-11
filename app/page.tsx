"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useTheme } from "./hooks/useTheme";
import { useRealtimeSession } from "./hooks/useRealtimeSession";
import { useSessionHistory } from "./hooks/useSessionHistory";
import type { SavedSession } from "./hooks/useSessionHistory";
import { Header } from "./components/Header";
import { VoiceOrb, OrbState } from "./components/VoiceOrb";
import { TranscriptPane } from "./components/TranscriptPane";
import { ActionFeed } from "./components/ActionFeed";
import { QuickActions, QuickActionName } from "./components/QuickActions";
import { EditableActionCard, UserAction, ACTION_TEMPLATES } from "./components/EditableActionCard";
import { MobileTabBar, MobileTab } from "./components/MobileTabBar";
import { SessionsPanel, SessionsPanelOverlay } from "./components/SessionsPanel";
import { ChatInput } from "./components/ChatInput";
import { ScrollArea } from "./components/ui/scroll-area";

// ── Responsive layout ────────────────────────────────────
type Layout = "desktop" | "tablet" | "mobile";

function useLayout(): Layout {
  const [layout, setLayout] = useState<Layout>("desktop");
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setLayout(w < 720 ? "mobile" : w < 1024 ? "tablet" : "desktop");
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return layout;
}

// ── Elapsed timer ─────────────────────────────────────────
function useElapsed(running: boolean): string {
  const [secs, setSecs] = useState(0);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      setSecs(0);
      ref.current = setInterval(() => setSecs((s) => s + 1), 1000);
    } else {
      if (ref.current) clearInterval(ref.current);
    }
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [running]);

  const m = String(Math.floor(secs / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function nowTime() {
  const d = new Date();
  let h = d.getHours(), m = d.getMinutes();
  const ap = h >= 12 ? "PM" : "AM";
  h = ((h + 11) % 12) + 1;
  return `${h}:${String(m).padStart(2, "0")} ${ap}`;
}

// ── API helpers ───────────────────────────────────────────
async function runQuickAction(name: QuickActionName, args: Record<string, unknown>): Promise<{ result: string; details?: [string, string][] }> {
  const routes: Record<QuickActionName, string> = {
    search_context: "/api/tools/search-context",
    create_task:    "/api/tools/create-task",
    save_note:      "/api/tools/save-note",
  };

  const body =
    name === "create_task"
      ? { title: args.title, priority: args.priority, company: args.related }
      : name === "save_note"
      ? { company: args.account, contact: args.contact, summary: args.summary }
      : { query: args.query };

  const res = await fetch(routes[name], {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json() as Record<string, unknown>;

  if (name === "search_context" && json.found) {
    const data = json.data as Record<string, unknown>;
    const details: [string, string][] = [
      ["Company",  String((data as Record<string, unknown>).company ?? "")],
      ["Revenue",  String((data as Record<string, unknown>).revenue ?? "")],
      ["Stage",    String(((data as Record<string, unknown>).deal as Record<string, unknown>)?.stage ?? "")],
      ["Value",    String(((data as Record<string, unknown>).deal as Record<string, unknown>)?.value ?? "")],
    ];
    return { result: String(json.message), details };
  }

  return { result: String(json.message ?? "Done") };
}

// ── Main page ─────────────────────────────────────────────
export default function Home() {
  const [theme, setTheme] = useTheme();
  const layout = useLayout();
  const {
    status,
    toolCalls,
    transcriptEntries,
    startSession,
    stopSession,
    resetSession,
    editTranscript,
    restoreSession,
    sendTextMessage,
    textPending,
  } = useRealtimeSession();

  const { sessions, remove: removeSession, upsert: upsertSession, clearAll: clearAllSessions, deserialize } = useSessionHistory();

  const isActive   = status === "connected" || status === "listening" || status === "speaking";
  const recording  = status !== "idle" && status !== "error" && status !== "connecting";
  const elapsed    = useElapsed(recording);
  const aiTyping   = status === "connected" || status === "speaking" || textPending;

  const orbState: OrbState =
    status === "speaking"                              ? "speaking"  :
    status === "listening" || status === "connected"   ? "listening" :
    "idle";

  // Call context — updated whenever a search_context tool call succeeds
  const [callContext, setCallContext] = useState<{ company: string; contact?: string } | null>(null);

  // User-driven quick actions
  const [userActions, setUserActions] = useState<UserAction[]>([]);

  // Track when the current session started (for saving)
  const sessionStartRef = useRef<Date>(new Date());
  const currentSessionIdRef = useRef(`s${Date.now()}`);
  const upsertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-save the current session whenever content changes (debounced)
  useEffect(() => {
    if (transcriptEntries.length === 0) return;
    if (upsertTimerRef.current) clearTimeout(upsertTimerRef.current);
    upsertTimerRef.current = setTimeout(() => {
      upsertSession(
        currentSessionIdRef.current,
        transcriptEntries,
        toolCalls,
        userActions,
        callContext,
        sessionStartRef.current,
      );
    }, 400);
    return () => { if (upsertTimerRef.current) clearTimeout(upsertTimerRef.current); };
  }, [transcriptEntries, toolCalls, userActions, callContext, upsertSession]);
  const actionIdRef = useRef(1);

  // Sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Tablet drawer
  const [drawerOpen, setDrawerOpen] = useState(true);
  // Mobile tab
  const [mobileTab, setMobileTab] = useState<MobileTab>("chat");

  const openAction = useCallback((name: QuickActionName) => {
    if (layout === "mobile") setMobileTab("actions");
    if (layout === "tablet") setDrawerOpen(true);
    const tpl = ACTION_TEMPLATES[name];
    const id = `u${actionIdRef.current++}`;
    setUserActions((arr) => [...arr, {
      id, name, status: "draft",
      args: JSON.parse(JSON.stringify(tpl.defaults)),
      t: nowTime(), result: null, details: null,
    }]);
  }, [layout]);

  const updateAction = useCallback((id: string, args: Record<string, unknown>) => {
    setUserActions((arr) => arr.map((a) => a.id === id ? { ...a, args } : a));
  }, []);

  const runAction = useCallback(async (id: string) => {
    const action = userActions.find((a) => a.id === id);
    if (!action) return;
    setUserActions((arr) => arr.map((a) => a.id === id ? { ...a, status: "pending" } : a));
    try {
      const out = await runQuickAction(action.name, action.args);
      setUserActions((arr) => arr.map((a) => a.id === id
        ? { ...a, status: "success", result: out.result, details: out.details ?? null }
        : a
      ));
    } catch {
      setUserActions((arr) => arr.map((a) => a.id === id
        ? { ...a, status: "error", result: "Request failed", details: null }
        : a
      ));
    }
  }, [userActions]);

  const removeAction = useCallback((id: string) => {
    setUserActions((arr) => arr.filter((a) => a.id !== id));
  }, []);

  const handleOrbClick = () => {
    if (isActive) stopSession();
    else {
      sessionStartRef.current = new Date();
      startSession();
    }
  };

  // Update header call context whenever any search_context call succeeds
  useEffect(() => {
    const extract = (result: unknown) => {
      const r = result as Record<string, unknown> | null;
      if (!r?.found) return null;
      const data = r.data as Record<string, unknown> | null;
      if (!data) return null;
      const contacts = data.contacts as Array<{ name: string }> | undefined;
      return {
        company: String(data.company ?? ""),
        contact: contacts?.[0]?.name,
      };
    };

    for (let i = toolCalls.length - 1; i >= 0; i--) {
      const tc = toolCalls[i];
      if (tc.name === "search_context" && tc.status === "success") {
        const ctx = extract(tc.result);
        if (ctx) { setCallContext(ctx); return; }
      }
    }
    for (let i = userActions.length - 1; i >= 0; i--) {
      const a = userActions[i];
      if (a.name === "search_context" && a.status === "success") {
        const ctx = extract(a.result);
        if (ctx) { setCallContext(ctx); return; }
      }
    }
  }, [toolCalls, userActions]);

  const handleNewSession = () => {
    resetSession();
    setUserActions([]);
    setCallContext(null);
    sessionStartRef.current = new Date();
    currentSessionIdRef.current = `s${Date.now()}`;
  };

  // Restore a previous session — loads state back and closes the sidebar
  const handleRestoreSession = useCallback((saved: SavedSession) => {
    const { transcriptEntries: entries, toolCalls: calls, userActions: ua, callContext: ctx } = deserialize(saved);
    stopSession();
    restoreSession(entries, calls);
    setUserActions(ua);
    setCallContext(ctx);
    setSidebarOpen(false);
    // Track this session's ID so auto-save updates it in place
    currentSessionIdRef.current = saved.id;
    sessionStartRef.current = new Date(saved.startedAt);
  }, [deserialize, stopSession, restoreSession]);

  const orbSize = layout === "mobile" ? 104 : layout === "tablet" ? 112 : 124;

  // ── Sub-sections ─────────────────────────────────────────
  const OrbBlock = (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: layout === "mobile" ? "18px 0 10px" : "24px 0 14px",
    }}>
      <VoiceOrb state={orbState} size={orbSize} onClick={handleOrbClick} />
    </div>
  );

  const TranscriptSection = (
    <ScrollArea style={{ flex: 1, minHeight: 0 }}>
      <div style={{
        padding: layout === "mobile" ? "8px 16px 16px" : "12px 32px 16px",
        display: "flex", flexDirection: "column", gap: 12,
      }}>
        <TranscriptPane
          entries={transcriptEntries}
          onEdit={editTranscript}
          aiTyping={aiTyping && transcriptEntries.length > 0}
        />
      </div>
    </ScrollArea>
  );

  const TranscriptColumn = (
    <>
      {OrbBlock}
      {TranscriptSection}
      <ChatInput onSend={(text) => sendTextMessage(text, transcriptEntries)} isSessionActive={isActive} />
    </>
  );

  const FeedSection = (
    <ScrollArea style={{ flex: 1, minHeight: 0 }}>
      <div style={{
        padding: layout === "mobile" ? "12px 16px 80px" : "16px 22px 22px",
        display: "flex", flexDirection: "column", gap: 10,
      }}>
        {/* Quick action pills live here */}
        <ActionFeed
          toolCalls={toolCalls}
          userActionCount={userActions.length}
          quickActionsSlot={<QuickActions onPick={openAction} />}
        />
        {userActions.map((a) => (
          <EditableActionCard
            key={a.id}
            action={a}
            onChange={(args) => updateAction(a.id, args)}
            onRun={() => runAction(a.id)}
            onRemove={() => removeAction(a.id)}
          />
        ))}
      </div>
    </ScrollArea>
  );

  // Shared header props
  const headerProps = {
    recording, elapsed,
    onEnd: handleNewSession,
    theme, onThemeChange: setTheme,
    callContext,
    sidebarOpen,
    onToggleSidebar: () => setSidebarOpen(o => !o),
  };

  // ── Mobile layout ─────────────────────────────────────────
  if (layout === "mobile") {
    return (
      <div style={{
        display: "flex", flexDirection: "column", height: "100dvh",
        background: "var(--vr-bg)", color: "var(--vr-text)",
        position: "relative", overflow: "hidden",
      }}>
        <Header {...headerProps} compact />
        {/* Mobile sessions panel is a full-screen overlay */}
        <SessionsPanelOverlay
          open={sidebarOpen}
          sessions={sessions}
          onRestore={handleRestoreSession}
          onDelete={removeSession}
          onClearAll={clearAllSessions}
          onClose={() => setSidebarOpen(false)}
        />
        {mobileTab === "chat" ? TranscriptColumn : FeedSection}
        <MobileTabBar
          tab={mobileTab}
          setTab={setMobileTab}
          actionCount={toolCalls.length + userActions.length}
        />
      </div>
    );
  }

  // ── Tablet layout ─────────────────────────────────────────
  if (layout === "tablet") {
    return (
      <div style={{
        display: "flex", flexDirection: "column", height: "100dvh",
        background: "var(--vr-bg)", color: "var(--vr-text)",
      }}>
        <Header {...headerProps} />
        <div style={{ flex: 1, minHeight: 0, display: "flex", position: "relative" }}>
          {/* Sessions sidebar */}
          <SessionsPanel
            open={sidebarOpen}
            sessions={sessions}
            onRestore={handleRestoreSession}
            onDelete={removeSession}
            onClearAll={clearAllSessions}
            onClose={() => setSidebarOpen(false)}
          />

          {/* Center: transcript */}
          <div style={{
            flex: 1, minWidth: 0, display: "flex", flexDirection: "column",
            borderRight: "1px solid var(--vr-hairline)",
          }}>
            {TranscriptColumn}
          </div>

          {/* Right: action drawer */}
          <div style={{
            width: drawerOpen ? 360 : 0,
            transition: "width .28s cubic-bezier(.4,0,.2,1)",
            background: "var(--vr-surface)",
            display: "flex", flexDirection: "column",
            overflow: "hidden", flexShrink: 0,
          }}>
            {drawerOpen && FeedSection}
          </div>

          {/* Drawer toggle */}
          <button
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label={drawerOpen ? "Collapse action feed" : "Open action feed"}
            style={{
              position: "absolute", top: 16,
              right: drawerOpen ? 372 : 12,
              transition: "right .28s cubic-bezier(.4,0,.2,1)",
              width: 34, height: 34, borderRadius: 10,
              appearance: "none", border: "none", cursor: "pointer",
              background: "var(--vr-surface)", color: "var(--vr-text2)",
              boxShadow: "var(--vr-card-shadow)",
              fontSize: 13, fontWeight: 600, lineHeight: 1,
            }}
          >{drawerOpen ? "›" : "‹"}</button>
        </div>
      </div>
    );
  }

  // ── Desktop layout ────────────────────────────────────────
  return (
    <div style={{
      display: "flex", flexDirection: "column", height: "100dvh",
      background: "var(--vr-bg)", color: "var(--vr-text)",
    }}>
      <Header {...headerProps} />
      <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
        {/* Sessions sidebar — slides in from the left */}
        <SessionsPanel
          open={sidebarOpen}
          sessions={sessions}
          onRestore={handleRestoreSession}
          onDelete={removeSession}
          onClearAll={clearAllSessions}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Center: orb + transcript + chat input */}
        <div style={{
          flex: "0 0 60%", display: "flex", flexDirection: "column",
          borderRight: "1px solid var(--vr-hairline)",
          overflow: "hidden",
          minWidth: 0,
        }}>
          {TranscriptColumn}
        </div>

        {/* Right: feed */}
        <div style={{
          flex: "1 1 40%", display: "flex", flexDirection: "column",
          background: "var(--vr-surface)", overflow: "hidden",
        }}>
          {FeedSection}
        </div>
      </div>
    </div>
  );
}
