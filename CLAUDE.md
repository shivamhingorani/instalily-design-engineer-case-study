# instalily-design-engineer-case-study

## What This Is
Voice-first sales agent built for the Instalily Design Engineer case study.
Sales reps use it during/after calls to capture notes, create tasks, and query customer context.

## Stack
- Next.js 16 (App Router)
- OpenAI Realtime API via WebRTC (browser ↔ OpenAI direct audio)
- Tailwind CSS v4 + custom CSS design system (dark theme, DM Sans/DM Mono fonts)
- No shadcn init — dependencies installed manually due to registry auth issue

## Architecture
- Browser opens WebRTC peer connection directly to OpenAI (audio bypasses our server)
- RTCDataChannel carries events: transcript deltas, tool calls, response done
- Next.js server only handles: ephemeral token exchange + tool call API routes

## Key Files
- `app/hooks/useRealtimeSession.ts` — all WebRTC logic, event handling, tool dispatch
- `app/components/VoiceOrb.tsx` — animated orb, reflects session state
- `app/components/TranscriptPane.tsx` — live transcript, click-to-edit
- `app/components/ActionFeed.tsx` — tool call cards (name, args, status, result)
- `app/api/session/route.ts` — ephemeral token from OpenAI (keeps API key server-side)
- `app/api/tools/save-note/route.ts` — mock note save
- `app/api/tools/create-task/route.ts` — mock task creation
- `app/api/tools/search-context/route.ts` — mock CRM lookup (Acme Corp, TechFlow, Global Retail)

## Tools the Agent Can Call
| Tool | Trigger phrases | Route |
|------|----------------|-------|
| `save_call_note` | "save that", "log this call" | `/api/tools/save-note` |
| `create_task` | "remind me", "follow up Friday" | `/api/tools/create-task` |
| `search_context` | "look up Acme Corp" | `/api/tools/search-context` |

## Environment
- `OPENAI_API_KEY` in `.env.local` (never committed)

## Deployment
- Target: Vercel
- Add `OPENAI_API_KEY` to Vercel environment variables

## Design Decisions to Be Able to Defend
- **WebRTC over WebSocket**: lower latency audio, built-in echo cancellation/jitter buffering, audio never hits our server
- **Ephemeral token pattern**: API key stays server-side, client gets a short-lived token
- **VAD (server-side)**: no push-to-talk, OpenAI detects speech automatically
- **Editable transcript**: builds trust — rep can correct mishearings before note is saved

## Case Study Requirements Chosen
- ✅ Responsive desktop + mobile layout
- ✅ Real-time transcription with trust/correction (editable bubbles)
- ✅ Mock tool integrations (save note, create task, search context)