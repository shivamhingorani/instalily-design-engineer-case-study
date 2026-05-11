"use client";

import { useState, useRef, useCallback } from "react";
import type { ToolCall } from "../components/ActionFeed";
import type { TranscriptEntry } from "../components/TranscriptPane";

export type SessionStatus = "idle" | "connecting" | "connected" | "listening" | "speaking" | "error";

interface UseRealtimeSessionReturn {
  status: SessionStatus;
  toolCalls: ToolCall[];
  transcriptEntries: TranscriptEntry[];
  startSession: () => Promise<void>;
  stopSession: () => void;
  resetSession: () => void;
  editTranscript: (id: string, newText: string) => void;
  addTranscriptEntry: (role: "user" | "assistant", text: string) => void;
  sendTextMessage: (text: string, history?: TranscriptEntry[]) => void;
  restoreSession: (entries: TranscriptEntry[], calls: ToolCall[]) => void;
  audioLevel: number;
  errorMessage: string | null;
  textPending: boolean;
}

export function useRealtimeSession(): UseRealtimeSessionReturn {
  const [status, setStatus] = useState<SessionStatus>("idle");
  const [toolCalls, setToolCalls] = useState<ToolCall[]>([]);
  const [transcriptEntries, setTranscriptEntries] = useState<TranscriptEntry[]>([]);
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [textPending, setTextPending] = useState(false);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number>(0);

  // Track in-progress transcript items
  const userTranscriptItemRef = useRef<string | null>(null);
  const assistantTranscriptItemRef = useRef<string | null>(null);

  // Prevent duplicate tool call execution (OpenAI can fire response.done more than once)
  const handledCallIdsRef = useRef<Set<string>>(new Set());

  const addOrUpdateTranscript = useCallback((
    id: string,
    role: "user" | "assistant",
    text: string,
    isFinal: boolean
  ) => {
    setTranscriptEntries((prev) => {
      const existing = prev.findIndex((e) => e.id === id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { ...updated[existing], text, isFinal };
        return updated;
      }
      return [...prev, { id, role, text, isFinal, timestamp: new Date() }];
    });
  }, []);

  const trackAudioLevel = useCallback((stream: MediaStream) => {
    const ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analyserRef.current = analyser;

    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((a, b) => a + b, 0) / data.length;
      setAudioLevel(avg / 128);
      animFrameRef.current = requestAnimationFrame(tick);
    };
    tick();
  }, []);

  const handleToolCall = useCallback(async (
    callId: string,
    name: string,
    args: Record<string, unknown>
  ) => {
    if (handledCallIdsRef.current.has(callId)) return;
    handledCallIdsRef.current.add(callId);

    const toolCall: ToolCall = {
      id: callId,
      name,
      args,
      status: "pending",
      timestamp: new Date(),
    };
    setToolCalls((prev) => [...prev, toolCall]);

    const routeMap: Record<string, string> = {
      save_call_note: "/api/tools/save-note",
      create_task: "/api/tools/create-task",
      search_context: "/api/tools/search-context",
    };

    const route = routeMap[name];
    if (!route) return;

    try {
      const res = await fetch(route, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      const result = await res.json();

      setToolCalls((prev) =>
        prev.map((tc) =>
          tc.id === callId ? { ...tc, status: "success", result } : tc
        )
      );

      // Send tool result back to OpenAI
      if (dcRef.current?.readyState === "open") {
        dcRef.current.send(
          JSON.stringify({
            type: "conversation.item.create",
            item: {
              type: "function_call_output",
              call_id: callId,
              output: JSON.stringify(result),
            },
          })
        );
        dcRef.current.send(JSON.stringify({ type: "response.create" }));
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Unknown error";
      setToolCalls((prev) =>
        prev.map((tc) =>
          tc.id === callId ? { ...tc, status: "error", result: { error: errMsg } } : tc
        )
      );
    }
  }, []);

  const handleDataChannelMessage = useCallback(
    (event: MessageEvent) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      const type = msg.type as string;

      switch (type) {
        // Session ready
        case "session.created":
        case "session.updated":
          setStatus("connected");
          break;

        // User speech started
        case "input_audio_buffer.speech_started":
          setStatus("listening");
          break;

        // User speech ended
        case "input_audio_buffer.speech_stopped":
          setStatus("connected");
          break;

        // Response started (AI speaking)
        case "response.created":
          setStatus("speaking");
          break;

        // Response done
        case "response.done":
          setStatus("connected");
          // Handle function calls in response
          {
            const response = msg.response as Record<string, unknown> | undefined;
            const output = response?.output as Array<Record<string, unknown>> | undefined;
            if (output) {
              for (const item of output) {
                if (item.type === "function_call") {
                  const argsStr = item.arguments as string;
                  let args: Record<string, unknown> = {};
                  try { args = JSON.parse(argsStr); } catch { /* empty */ }
                  handleToolCall(
                    item.call_id as string,
                    item.name as string,
                    args
                  );
                }
              }
            }
          }
          break;

        // Live user transcript delta
        case "conversation.item.input_audio_transcription.delta":
          {
            const itemId = msg.item_id as string;
            if (!userTranscriptItemRef.current) {
              userTranscriptItemRef.current = itemId;
            }
            const delta = msg.delta as string || "";
            setTranscriptEntries((prev) => {
              const existing = prev.findIndex((e) => e.id === itemId);
              if (existing >= 0) {
                const updated = [...prev];
                updated[existing] = {
                  ...updated[existing],
                  text: updated[existing].text + delta,
                  isFinal: false,
                };
                return updated;
              }
              return [...prev, { id: itemId, role: "user", text: delta, isFinal: false, timestamp: new Date() }];
            });
          }
          break;

        // Final user transcript
        case "conversation.item.input_audio_transcription.completed":
          {
            const itemId = msg.item_id as string;
            const transcript = msg.transcript as string || "";
            addOrUpdateTranscript(itemId, "user", transcript, true);
            userTranscriptItemRef.current = null;
          }
          break;

        // AI text delta
        case "response.audio_transcript.delta":
          {
            const itemId = msg.item_id as string;
            if (!assistantTranscriptItemRef.current) {
              assistantTranscriptItemRef.current = itemId;
            }
            const delta = msg.delta as string || "";
            setTranscriptEntries((prev) => {
              const existing = prev.findIndex((e) => e.id === itemId);
              if (existing >= 0) {
                const updated = [...prev];
                updated[existing] = {
                  ...updated[existing],
                  text: updated[existing].text + delta,
                  isFinal: false,
                };
                return updated;
              }
              return [...prev, { id: itemId, role: "assistant", text: delta, isFinal: false, timestamp: new Date() }];
            });
          }
          break;

        // AI text final
        case "response.audio_transcript.done":
          {
            const itemId = msg.item_id as string;
            const transcript = msg.transcript as string || "";
            addOrUpdateTranscript(itemId, "assistant", transcript, true);
            assistantTranscriptItemRef.current = null;
          }
          break;

        default:
          break;
      }
    },
    [addOrUpdateTranscript, handleToolCall]
  );

  const startSession = useCallback(async () => {
    setStatus("connecting");
    setErrorMessage(null);

    try {
      // 1. Get ephemeral token
      const tokenRes = await fetch("/api/session", { method: "POST" });
      if (!tokenRes.ok) throw new Error("Failed to get session token");
      const { client_secret } = await tokenRes.json();
      const ephemeralKey = client_secret?.value;
      if (!ephemeralKey) throw new Error("No ephemeral key in response");

      // 2. Get microphone
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      trackAudioLevel(stream);

      // 3. Create peer connection
      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      // 4. Attach remote audio
      const audio = new Audio();
      audio.autoplay = true;
      audioRef.current = audio;
      pc.ontrack = (e) => { audio.srcObject = e.streams[0]; };

      // 5. Add mic track
      pc.addTrack(stream.getTracks()[0]);

      // 6. Create data channel
      const dc = pc.createDataChannel("oai-events");
      dcRef.current = dc;
      dc.onmessage = handleDataChannelMessage;
      dc.onopen = () => setStatus("connected");

      // 7. SDP offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const sdpRes = await fetch(
        "https://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${ephemeralKey}`,
            "Content-Type": "application/sdp",
          },
          body: offer.sdp,
        }
      );

      if (!sdpRes.ok) throw new Error("SDP exchange failed");
      const answerSdp = await sdpRes.text();
      await pc.setRemoteDescription({ type: "answer", sdp: answerSdp });

    } catch (err) {
      const msg = err instanceof Error ? err.message : "Connection failed";
      setErrorMessage(msg);
      setStatus("error");
      stopSession();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleDataChannelMessage, trackAudioLevel]);

  const stopSession = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    dcRef.current?.close();
    pcRef.current?.close();
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    if (audioRef.current) {
      audioRef.current.srcObject = null;
    }
    pcRef.current = null;
    dcRef.current = null;
    mediaStreamRef.current = null;
    setStatus("idle");
    setAudioLevel(0);
  }, []);

  const editTranscript = useCallback((id: string, newText: string) => {
    setTranscriptEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, text: newText } : e))
    );
  }, []);

  const sendTextMessage = useCallback((text: string, history: TranscriptEntry[] = []) => {
    const id = `text_${Date.now()}`;
    addOrUpdateTranscript(id, "user", text, true);

    if (dcRef.current?.readyState === "open") {
      dcRef.current.send(JSON.stringify({
        type: "conversation.item.create",
        item: {
          type: "message",
          role: "user",
          content: [{ type: "input_text", text }],
        },
      }));
      dcRef.current.send(JSON.stringify({ type: "response.create" }));
    } else {
      // No active voice session — use chat completions REST API
      setTextPending(true);
      const messages = [
        ...history.map(e => ({ role: e.role, content: e.text })),
        { role: "user" as const, content: text },
      ];
      fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      })
        .then(r => r.json())
        .then(data => {
          setTextPending(false);
          // Surface any tool calls the agent made into the feed
          if (Array.isArray(data.executedToolCalls) && data.executedToolCalls.length) {
            const newCalls: ToolCall[] = (data.executedToolCalls as Array<{
              id: string; name: string;
              args: Record<string, unknown>;
              result: Record<string, unknown>;
            }>).map(tc => ({
              id: tc.id,
              name: tc.name,
              args: tc.args,
              status: "success" as const,
              result: tc.result,
              timestamp: new Date(),
            }));
            setToolCalls(prev => [...prev, ...newCalls]);
          }
          if (data.text) {
            addOrUpdateTranscript(`ai_${Date.now()}`, "assistant", data.text, true);
          }
        })
        .catch(() => {
          setTextPending(false);
          addOrUpdateTranscript(`ai_err_${Date.now()}`, "assistant", "Sorry, something went wrong.", true);
        });
    }
  }, [addOrUpdateTranscript]);

  const restoreSession = useCallback((entries: TranscriptEntry[], calls: ToolCall[]) => {
    setTranscriptEntries(entries);
    setToolCalls(calls);
  }, []);

  const addTranscriptEntry = useCallback((role: "user" | "assistant", text: string) => {
    const id = `manual_${Date.now()}`;
    setTranscriptEntries((prev) => [
      ...prev,
      { id, role, text, isFinal: true, timestamp: new Date() },
    ]);
  }, []);

  const resetSession = useCallback(() => {
    stopSession();
    setTranscriptEntries([]);
    setToolCalls([]);
    setErrorMessage(null);
    handledCallIdsRef.current.clear();
  }, [stopSession]);

  return {
    status,
    toolCalls,
    transcriptEntries,
    startSession,
    stopSession,
    resetSession,
    editTranscript,
    addTranscriptEntry,
    sendTextMessage,
    restoreSession,
    audioLevel,
    errorMessage,
    textPending,
  };
}
