# VoiceRep — Instalily Design Engineer Case Study

A voice-first AI sales assistant built for the Instalily Design Engineer case study. Sales reps use it during and after calls to capture notes, create tasks, and query customer context — all by speaking or typing.

**Built by:** Shivam Hingorani

---

## Quick Start

```bash
npm install
cp .env.example .env.local
# Paste your OpenAI API key into .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Environment Variables

| Variable | Description |
|---|---|
| `OPENAI_API_KEY` | Your OpenAI API key (requires Realtime API access) |

---

## Testing the App

### Voice mode
1. Click the blue orb to start a session — your browser will ask for microphone permission
2. Speak naturally; the transcript appears in real time as you talk
3. The AI responds with audio and text
4. Click any of your lines in the transcript to correct a mishearing before saving

### Text mode
Type in the input at the bottom of the transcript panel and press **Enter**. Works without starting a voice session.

### Suggested prompts to try

| Goal | Example phrase |
|---|---|
| Look up a client | "Look up Acme Corp" / "What do we know about TechFlow?" |
| Save call notes | "Save notes from today's call — positive sentiment, they want a proposal by Friday" |
| Create a task | "Remind me to follow up with Jordan at Acme next Tuesday" |

**Mock CRM includes:** Acme Corp, TechFlow Solutions, Global Retail Inc. Any other company name returns a "new prospect" message.

### What to observe
- **Transcript** — live word-by-word transcription; filler words (um, uh, etc.) are underlined in amber
- **Agent Actions panel** — tool calls appear here with name, arguments, and result (works for both voice and text queries)
- **Header** — updates to show the active company once `search_context` succeeds
- **Sessions panel** — click the panel icon (top-left) to see past sessions; click any to restore it

---

## Architecture

```
Browser
├── WebRTC audio stream ──────────────────────→ OpenAI Realtime API
├── RTCDataChannel (events) ←──────────────── transcript deltas, tool calls
└── fetch() ──→ /api/tools/* (tool call execution)

Next.js Server
├── POST /api/session        ephemeral token exchange (API key stays server-side)
├── POST /api/chat           text-mode: gpt-4o-mini with agentic tool loop
├── POST /api/tools/search-context   mock CRM lookup
├── POST /api/tools/save-note        mock note persistence
└── POST /api/tools/create-task      mock task creation
```

### Key decisions

**WebRTC over WebSocket for audio** — WebRTC gives the browser built-in echo cancellation, jitter buffering, and adaptive bitrate. Audio goes directly browser → OpenAI without touching our server, which reduces latency and avoids bandwidth costs.

**Ephemeral token pattern** — The server calls `/v1/realtime/sessions` to get a short-lived client secret. The browser uses that to connect directly to OpenAI. The real API key never leaves the server.

**Server-side VAD** — OpenAI detects speech boundaries automatically; no push-to-talk needed. Configured with 700 ms silence threshold.

**Text path with tool loop** — `/api/chat` uses `gpt-4o-mini` with the same three tools registered. It runs an agentic loop (up to 5 turns) so a typed query like "look up Acme" triggers `search_context`, executes it, and returns both the tool result and the AI's response in a single request.

**Session persistence** — Sessions are stored in `localStorage` (up to 40 entries, Date objects serialized as ISO strings). Auto-saved 400 ms after any content change; restored fully on click.

---

## Project Structure

```
app/
  page.tsx                  Main layout (desktop / tablet / mobile)
  globals.css               Design token system (--vr-* CSS custom properties)
  layout.tsx                Font loading, metadata
  hooks/
    useRealtimeSession.ts   All WebRTC logic, transcript state, tool dispatch
    useSessionHistory.ts    localStorage persistence for past sessions
    useTheme.ts             Light/dark theme toggle
  components/
    VoiceOrb.tsx            Animated orb reflecting session state
    TranscriptPane.tsx      Live transcript with editable bubbles + filler highlights
    ActionFeed.tsx          Tool call cards (name, args, status, result)
    EditableActionCard.tsx  User-triggered quick action forms
    SessionsPanel.tsx       Left sidebar: past sessions list + restore
    ChatInput.tsx           Text input for typed queries
    Header.tsx              User identity, active company, REC timer
    QuickActions.tsx        Quick-action pill buttons
  api/
    session/route.ts        Ephemeral token from OpenAI
    chat/route.ts           Text-mode chat completions with tool loop
    tools/
      search-context/       Mock CRM lookup
      save-note/            Mock note save
      create-task/          Mock task creation
components/
  ai-elements/              Vercel AI Elements (Message, Transcription, SpeechInput)
```

---

## Design Handoff

The original design brief and HTML mockup are in [`design_handoff_voicerep/`](./design_handoff_voicerep/). The implementation follows the spec's layout, color system, and component hierarchy closely.
