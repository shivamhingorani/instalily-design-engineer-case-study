# VoiceRep — Voice-First Sales Agent

A voice-first AI assistant for sales reps to capture post-call notes, create follow-up tasks, and query customer context — built with Next.js, OpenAI Realtime API, and WebRTC.

## Stack

- **Next.js 16** (App Router)
- **OpenAI Realtime API** via **WebRTC** (browser ↔ OpenAI direct audio)
- **Tailwind CSS v4** + custom design system
- **shadcn/ui** components

## Transport Decision: WebRTC over WebSocket

WebRTC is used for audio transport because:
1. **Built-in audio optimizations** — jitter buffering, echo cancellation, adaptive bitrate
2. **Peer-to-peer audio path** — browser audio goes directly to OpenAI without touching our server
3. **Lower latency** — no extra hop through your backend for audio frames
4. WebSocket still serves as the data channel for events/tool calls via `RTCDataChannel`

## Architecture

```
Browser
├── WebRTC audio stream → OpenAI Realtime API (direct)
├── RTCDataChannel ← events (transcript deltas, tool calls, responses)
└── fetch() → /api/tools/* (when tool calls fire)

Next.js Server
├── POST /api/session → OpenAI (ephemeral token exchange, API key stays server-side)
├── POST /api/tools/save-note → mock CRM
├── POST /api/tools/create-task → mock task system
└── POST /api/tools/search-context → mock customer database
```

## Tools

| Tool | Trigger | Route |
|------|---------|-------|
| `save_call_note` | "Save that", "Log this call" | `/api/tools/save-note` |
| `create_task` | "Remind me", "Follow up Friday" | `/api/tools/create-task` |
| `search_context` | "Look up Acme Corp" | `/api/tools/search-context` |

Mock customers in search: `Acme Corp`, `TechFlow Solutions`, `Global Retail Inc`

## Setup

```bash
npm install
cp .env.example .env.local
# Add your OPENAI_API_KEY to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Features

- 🎙️ Real-time voice with VAD (no push-to-talk needed)
- 📝 Live transcript with editable corrections (click any line)
- 🔧 Action feed showing tool calls with name, args, status, result
- 📱 Responsive — desktop 2-panel, mobile tabbed layout
- 🔒 API key never exposed to client (ephemeral token pattern)
