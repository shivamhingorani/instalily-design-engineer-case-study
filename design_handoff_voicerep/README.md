# Handoff: VoiceRep — Voice-First Sales Assistant

## Overview
VoiceRep is a voice-first sales assistant that helps reps capture post-call notes, create follow-up tasks, and look up customer context with their voice. The design covers three responsive forms (desktop, tablet, mobile) and ships with a live, scripted demo call plus three user-driven quick actions (search context, new follow-up task, save structured note). Light and dark themes are first-class.

## About the Design Files
The files in this bundle are **design references created in HTML/JSX with inline-Babel React** — prototypes that demonstrate intended look, motion, and behavior. They are **not** production code to copy directly. The task is to **recreate these designs inside the target codebase's existing environment** (e.g., a native React/Next.js app, SwiftUI, or whatever framework the product team uses), following that codebase's established patterns, component library, design tokens, and routing/state conventions. If no environment exists yet, choose the framework that best fits the product (React + Tailwind is a reasonable default for a web SaaS surface like this).

Treat `voicerep-app.jsx` as a **spec**, not a starting point: read the structure, copy the numeric values (sizes, paddings, radii, colors, durations), but rebuild against real components.

## Fidelity
**High-fidelity (hifi).** All colors, typography sizes, weights, spacing, border-radii, shadow recipes, and motion timings are intentional and final. The dev should match these pixel-for-pixel using the codebase's existing primitives.

## Screens / Views

The product is **one screen** (the active-call surface) rendered in three layouts. There is no multi-page navigation in scope — but the design assumes it lives inside a larger CRM-style app, so it should be embeddable in a routed shell.

### 1. Desktop (1440 × 900) — primary
- **Layout**: Vertical flex. Header (height auto, ~62px). Body splits horizontally: left panel **55%**, right panel **45%**.
- **Left panel** (transcript):
  - Hairline right border `1px solid rgba(60,60,67,0.06)`.
  - Orb block at top: centered column, 24px top / 14px bottom padding, gap 14px. Voice orb 124px diameter, then status label, then a row of two pill buttons (Restart / Pause), then a row of three quick-action chips.
  - Transcript scroller below: padding `12px 32px 24px`, gap 12px between bubbles. Sticky-feeling date chip at top: "POST-CALL · MAY 11, 2026" in a 999px-radius gray pill.
- **Right panel** (action feed): padding `16px 22px 22px`, gap 10px between cards. Header row: "Agent Actions" (590/14px) + subtitle "N actions this call" (400/12px) on left; "Auto-run" pill on right.

### 2. Tablet (1024 × 768)
- Same two-panel structure, but the right panel is a **collapsible drawer** (width 360 → 0, transition `.28s cubic-bezier(.4,0,.2,1)`).
- A round 34×34 chevron button (`›` / `‹`) floats at `top: 16, right: 12 (or 372 when open)` to toggle. Background `#FFFFFF`, the card-shadow recipe below.
- Opening a user-driven action auto-opens the drawer.

### 3. Mobile (390 × 844)
- Single column with a bottom tab bar (position: absolute, glass background, blur 22px).
- Two tabs: **Transcript** (orb + bubbles) and **Actions** (feed). Active tab uses the blue chip background; inactive uses gray surface alt.
- Active actions tab shows a red badge with action count.
- Mobile header is "compact": padding `10px 16px`, smaller title (15px), context label truncated to "Acme · Cooper".
- Opening a user-driven action auto-switches to the Actions tab.

## Components

### Voice Orb
- **Diameter**: 124px desktop / 112px tablet / 104px mobile.
- **Shape**: perfect circle, `border-radius: 50%`, no border.
- **Background**: two stacked radial gradients — a top-left white highlight (`radial-gradient(circle at 35% 30%, #ffffff44, transparent 55%)`) over a body gradient (`radial-gradient(circle at 50% 60%, <core>, <edge>)`).
- **Shadow recipe**: `0 0 0 10px <halo>, 0 14px 32px <halo>, inset 0 -10px 22px rgba(0,0,0,0.12)`.
- **States** (cycle on click):
  - `idle`: core `#7AB6FF`, edge `#3B8BFF`, halo `rgba(122,182,255,0.16)`. No animation. Scale 1.
  - `listening`: core `#0A6CFF`, edge `#0040DD`, halo `rgba(0,108,255,0.20)`. Scale 1.04. `vr-breathe` animation (2.4s ease-in-out infinite, scales between 1.02 and 1.06).
  - `speaking`: core `#34C759` (light) / `#30D158` (dark), edge `#1F9D4A`, halo `rgba(52,199,89,0.20)`. Scale 1.04. Same breathe animation.
- **Status label** below: 500/13px, color `text3`. When non-idle, prefixed by a 6px colored dot with a 4px halo.
- **Transitions**: transform 600ms `cubic-bezier(.4,0,.2,1)`, box-shadow 400ms ease, background 400ms ease.

### Transcript Bubble
- **Container**: column, gap 4px, `max-width: 78%`, aligned to the speaker side.
- **Bubble**:
  - User: bg `#DCEBFE` (light) / `#0A84FF` (dark). Text color `#1D1D1F` (light) / `#FFFFFF` (dark). Light-mode bubble adds `inset 0 0 0 1px rgba(0,122,255,0.18)` for a hairline edge.
  - AI: bg `#F2F2F7` (light) / `#2C2C2E` (dark). Text color matches theme `text`.
  - Padding `10px 14px`. Font `400 15.5px/1.42`. Letter-spacing `-0.01em`.
  - Border-radius: user `20px 20px 6px 20px`, AI `20px 20px 20px 6px`.
- **Meta row** below bubble: 400/11px, color `text4`. Format `<time>` + on user-only: ` · Tap to edit`.
- **Edit-on-tap** (user bubbles): clicking swaps the bubble's text content for a transparent `<textarea>` (min-height 48px). Enter (without Shift) or blur commits.
- **AI typing indicator**: three 6px dots animating `vr-dots` (1.2s ease-in-out infinite, staggered 0.15s).

### StatusPill
- **Padding** `3px 9px 3px 8px`, radius 999.
- 6px dot + label (590/11px, letter-spacing 0.2).
- Variants:
  - **pending** — bg `rgba(255,159,10,0.14)`, fg `#8A5A00`, dot `#FF9F0A` with halo `rgba(255,159,10,0.18)`, dot animates `vr-pulse` (1.4s ease-in-out infinite, opacity 1→0.35→1).
  - **success** ("Complete") — bg `rgba(52,199,89,0.14)`, fg `#1F7A3A`, dot `#34C759`.
  - **error** ("Failed") — bg `rgba(255,59,48,0.12)`, fg `#A1271E`, dot `#FF3B30`.
- Dark-mode tints use higher alpha (see Design Tokens).

### Action Card (scripted, read-only)
- Surface: bg `surface`, radius 14, shadow `0 1px 2px rgba(0,0,0,0.04), 0 6px 18px rgba(20,20,30,0.04)`.
- **Header row** (click toggles collapse): 12/14px padding, gap 10.
  - 26×26 rounded-7 monogram chip on the left — bg `surfaceAlt`, color `blue`, mono font, 600/13px. Content is the tool name initials (`lookup_account` → `LA`).
  - Title (590/13.5px, letter-spacing -0.01) on `tool.name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())`.
  - Subtitle (400/11.5px, color `text4`) — timestamp.
  - StatusPill.
  - Chevron `⌄` (rotates 180° when open, transition 0.18s).
- **Body** (when open): hairline top border, padding `10px 14px 14px`.
  - Argument rows: 78px-wide left label (500/11.5px `text4`), value chip (500/12px monospace, `argChipBg` background, 2/7 padding, 6px radius).
  - Result strip (when `tool.result` present): bg `successBg`, fg `successFg`, padding `8px 10px`, radius 8. Leads with a `✓` glyph.
  - Pending state shows a 12px spinner (`vr-spin` 0.9s linear infinite) + "Awaiting confirmation".

### EditableActionCard (user-driven)
Same chrome as ActionCard, but:
- Outline `1.5px solid rgba(0,122,255,0.18)` while in `draft` status.
- All argument values render as inputs/textareas/selects bound to `action.args[key]`.
- Bottom button row, right-aligned: `Cancel` (text link, color `text3`) and primary `Save / Create task / Save to CRM` pill (bg `blue`, white text, 6/14 padding, 999 radius, shadow `endBtnShadow`).
- On run, the card flips to read-only: chips replace inputs, success result strip appears, primary button becomes `Dismiss`.

### Header
- **Layout**: flex row, space-between. Padding `14px 24px` (desktop/tablet) or `10px 16px` (mobile).
- Background `rgba(251,251,253,0.72)` light / `rgba(20,20,22,0.72)` dark, with `backdrop-filter: saturate(180%) blur(20px)`.
- Bottom border `1px solid hairlineSoft`.
- **Left cluster**:
  - 22×22 rounded-6 brand mark: linear-gradient `#5AA9FF → #007AFF`, inset highlight `inset 0 1px 0 rgba(255,255,255,.4)`, outer shadow `0 1px 2px rgba(0,40,120,.18)`.
  - Wordmark "VoiceRep" — 600/16px (or 15 compact), letter-spacing -0.2.
  - Context label — 400/13px (or 12 compact), color `text4`. Format: `<Account> · <Contact>`.
- **Right cluster**:
  - REC pill (when recording): bg `recBg`, fg `recFg`, 6px dot in `red` with `vr-pulse` animation. Format `REC · MM:SS`.
  - Theme toggle (see below).
  - "End session" pill: bg `blue`, white text, 590/12px, 6/12 padding, 999 radius, shadow `endBtnShadow`.

### Theme Toggle
- Pill shape, 58×28 (52×26 compact). Bg `#E5E5EA` (light) / `#3A3A3C` (dark).
- Backdrop glyphs: `☀` at left, `☾` at right. Each fades to 0.5 opacity when inactive.
- Knob: 24px white circle (22px compact), shadow `0 1px 2px rgba(0,0,0,.20), 0 2px 6px rgba(0,0,0,.10)`.
- Knob position transitions `.28s cubic-bezier(.4,0,.2,1)`. `left: 2px` light, `left: <w - knob - 2>px` dark.

### QuickActions chips (3)
- Row of 3 buttons, gap 8, centered. Each: `7px 13px 7px 11px` padding, 999 radius, bg `surface`, shadow `pillRing` (`0 1px 2px rgba(0,0,0,.04), 0 0 0 1px rgba(60,60,67,.08)` in light; equivalents in dark).
- Glyph in blue + label in `text2`. Items:
  - `⌕` **Search context** → opens search-context editable card.
  - `✓` **New follow-up** → opens task editable card.
  - `✎` **Save note** → opens note editable card.

### Mobile Tab Bar
- Position absolute, bottom 0. Background `rgba(255,255,255,0.86)` / `rgba(20,20,22,0.86)` with `backdrop-filter: saturate(180%) blur(22px)`. Top border hairlineSoft, padding-bottom 6 (home-indicator inset).
- Each tab: 12/14px padding, column-flex (icon chip + 590/11.5px label). Active color `blue`, inactive `text3`.
- Icon chip: 18×18 rounded-5, bg `chipBg` (active) or `surfaceAlt`. Actions badge: red 14px pill, 700/9px white digit, top: -3, right: -6.

## Interactions & Behavior

### Auto-playing scripted demo
On load (or on `Restart`), the app auto-plays a 9-turn conversation:
1. user → AI greeting
2. AI confirms
3. **tool: lookup_account** (success)
4. user describes expansion
5. AI offers summary
6. **tool: create_note** (success)
7. user asks for follow-up demo
8. **tool: schedule_meeting** (pending — never resolves; demonstrates the pending state)
9. AI confirms scheduling

Delays: user-msg `2200ms`, AI-msg `2600ms`, tool-call `1400ms`. AI turns show a typing indicator before the bubble appears.

The orb mirrors the active turn: user-msg → listening, AI-msg → speaking, tool → listening.

### Quick actions (user-driven)
- Clicking a chip pushes a new draft card into `userActions`. On mobile, switches the tab bar to Actions; on tablet, opens the drawer.
- Each card has typed defaults so it's visually rich on first render (see `ACTION_TEMPLATES` in source for exact defaults).
- Primary button runs the template's `onRun(args)` → returns `{status, result, details?}`. The card flips to read-only.
- `Cancel` removes a draft card; `Dismiss` removes a saved one.

### Transcript editing
- Tapping a user bubble swaps it to a textarea. Enter (no Shift) or blur commits to a `drafts` map keyed by message index. Cmd-Enter also commits.

### Restart
- Resets `step` to 0 and clears `userActions`.

### Theme
- A module-level `themeStore` (get/set/sub) is shared across all three artboards, so toggling on the desktop instance also flips tablet & mobile.

### Animations & motion
| Name           | Duration | Easing                    | Notes                                         |
|----------------|----------|---------------------------|-----------------------------------------------|
| `vr-breathe`   | 2.4s     | ease-in-out, infinite     | Scale 1.02 ↔ 1.06. Orb when listening/speaking. |
| `vr-pulse`     | 1.3–1.4s | ease-in-out, infinite     | Opacity 1 ↔ 0.35. REC dot, pending-status dot.  |
| `vr-spin`      | 0.9s     | linear, infinite          | Rotate 0 → 360. Pending-action spinner.        |
| `vr-dots`      | 1.2s     | ease-in-out, infinite     | Staggered 0.15s. AI typing indicator.          |
| Orb transition | 600ms    | `cubic-bezier(.4,0,.2,1)` | transform; bg/shadow 400ms ease.               |
| Drawer slide   | 280ms    | `cubic-bezier(.4,0,.2,1)` | tablet right panel.                            |
| Theme knob     | 280ms    | `cubic-bezier(.4,0,.2,1)` | translate.                                     |
| Chevron flip   | 180ms    | ease                      | Card-collapse arrow.                           |

## State Management

Top-level state inside the single screen component:

```ts
type Layout = 'desktop' | 'tablet' | 'mobile';
type OrbState = 'idle' | 'listening' | 'speaking';
type Theme = 'light' | 'dark';
type ActionStatus = 'draft' | 'pending' | 'success' | 'error';

interface ScriptedTurn {
  kind: 'msg' | 'tool';
  // msg: who, t, text
  // tool: status, name, args, result, t
}

interface UserAction {
  id: string;             // e.g. "u1"
  name: 'search_context' | 'create_task' | 'save_note';
  status: ActionStatus;
  args: Record<string, unknown>;  // shape depends on `name` — see ACTION_TEMPLATES
  t: string;              // "2:14 PM"
  result: string | null;
  details: [string, string][] | null;
}

// State
const [theme, setTheme] = useStore(themeStore);
const [step, setStep] = useState(0);             // index into SCRIPT
const [orb, setOrb] = useState<OrbState>('listening');
const [drafts, setDrafts] = useState<Record<number, string>>({}); // edited transcript messages
const [editing, setEditing] = useState<number | null>(null);
const [drawerOpen, setDrawerOpen] = useState(true);
const [mobileTab, setMobileTab] = useState<'chat' | 'actions'>('chat');
const [userActions, setUserActions] = useState<UserAction[]>([]);
```

In production this should be backed by:
- A **transcript stream** from the voice provider (Deepgram, Whisper, etc.) feeding `messages`.
- A **tool-call event log** from the agent runtime feeding the action feed.
- A real **CRM client** for `lookup_account`, `create_note`, `create_task`, `schedule_meeting`, `save_note`.
- A **user preferences** store for theme.

## Data Fetching / Backend Contract (suggested)

The three quick actions imply these endpoints/tool calls:

```ts
// search_context
POST /api/agent/search-context
body: { query: string }
returns: { result: string; details: Array<[string, string]> }

// create_task
POST /api/agent/tasks
body: { title: string; due: string; owner: string; priority: 'Low'|'Medium'|'High'; related: string }
returns: { id: string; createdAt: string }

// save_note
POST /api/agent/notes
body: { account: string; contact: string; summary: string; next_step: string; tags: string[] }
returns: { id: string; account: string }
```

## Design Tokens

### Colors (light)
```
bg              #FBFBFD
surface         #FFFFFF
surfaceAlt      #F2F2F7
surfaceAlt2     #F5F5F7
hairline        rgba(60,60,67,0.10)
hairlineSoft    rgba(60,60,67,0.06)
text            #1D1D1F
text2           #3C3C43
text3           #6E6E73
text4           #8E8E93
blue            #007AFF
blueDeep        #0040DD
blueSoft        #5AA9FF
blueTint        #DCEBFE      // user bubble fill
blueTintEdge    rgba(0,122,255,0.18)
green           #34C759
amber           #FF9F0A
red             #FF3B30
successBg       rgba(52,199,89,0.07)
successFg       #1F7A3A
pendingBg       rgba(255,159,10,0.14)
pendingFg       #8A5A00
errorBg         rgba(255,59,48,0.12)
errorFg         #A1271E
recBg           rgba(255,59,48,0.10)
recFg           #A1271E
glassBg         rgba(251,251,253,0.72)
bottomBarBg     rgba(255,255,255,0.86)
chipBg          rgba(0,122,255,0.12)
argChipBg       #F2F2F7
```

### Colors (dark)
```
bg              #0B0B0D
surface         #1C1C1E
surfaceAlt      #2C2C2E
surfaceAlt2     #3A3A3C
hairline        rgba(255,255,255,0.10)
hairlineSoft    rgba(255,255,255,0.06)
text            #F2F2F7
text2           #E5E5EA
text3           #AEAEB2
text4           #8E8E93
blue            #0A84FF
blueTint        #1F3A5F
blueTintEdge    rgba(10,132,255,0.45)
userBubbleBg    #0A84FF      // (in dark, user bubble is solid blue + white text)
userBubbleFg    #FFFFFF
aiBubbleBg      #2C2C2E
aiBubbleFg      #F2F2F7
green           #30D158
amber           #FF9F0A
red             #FF453A
successBg       rgba(48,209,88,0.16)
successFg       #7CE0A1
pendingBg       rgba(255,159,10,0.20)
pendingFg       #FFC462
errorBg         rgba(255,69,58,0.20)
errorFg         #FF8A80
recBg           rgba(255,69,58,0.18)
recFg           #FF8A80
glassBg         rgba(20,20,22,0.72)
bottomBarBg     rgba(20,20,22,0.86)
chipBg          rgba(10,132,255,0.22)
argChipBg       #2C2C2E
```

### Typography
- **Family**: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", system-ui, sans-serif`.
- **Mono** (argument values, monogram chip, code-y bits): `"SF Mono", "JetBrains Mono", Menlo, ui-monospace, monospace`.
- **Scale used**:
  | Role                  | Size | Weight | LH   | Tracking |
  |-----------------------|------|--------|------|----------|
  | Body / bubble         | 15.5 | 400    | 1.42 | -0.01em  |
  | Card title            | 13.5 | 590    | 1.2  | -0.01em  |
  | Section title         | 14   | 600    | 1    | -0.1     |
  | Header wordmark       | 16   | 600    | 1    | -0.2     |
  | Pill label            | 11   | 590    | 1    | 0.2      |
  | Pill label small      | 12   | 590    | 1    | 0.1–0.2  |
  | Meta / timestamp      | 11   | 400    | 1    | —        |
  | Field label           | 11.5 | 500    | 1.4  | 0.05     |
  | Arg chip value (mono) | 12   | 500    | 1.5  | —        |
  | Date chip             | 11   | 500    | 1    | 0.4      |
- **Weight 590** is the SF "Semibold lite" used widely on Apple platforms. If unavailable, substitute 600.

### Spacing
- Base unit **8pt grid**.
- Common values: 4, 6, 8, 10, 12, 14, 16, 22, 24, 32.
- Card internal padding: `12px 14px` header, `10px 14px 14px` body.
- Panel paddings: desktop transcript `12px 32px 24px`, feed `16px 22px 22px`. Mobile `8px 16px 80px` (80 to clear tab bar).

### Border radius
- Bubbles: `20px 20px 6px 20px` (user) / `20px 20px 20px 6px` (AI).
- Cards: `14`.
- Pills / chips: `999`.
- Field inputs / arg chips: `6–8`.
- Brand mark: `6`.
- Monogram chip: `7`.
- Toggle: `999` track, `50%` knob.

### Shadows
```
cardShadow (light)      0 1px 2px rgba(0,0,0,0.04), 0 6px 18px rgba(20,20,30,0.04)
cardShadow (dark)       0 1px 2px rgba(0,0,0,0.45), 0 6px 18px rgba(0,0,0,0.30)
pillRing (light)        0 1px 2px rgba(0,0,0,.04), 0 0 0 1px rgba(60,60,67,.08)
pillRing (dark)         0 1px 2px rgba(0,0,0,.30), 0 0 0 1px rgba(255,255,255,.08)
endBtnShadow (light)    0 1px 2px rgba(0,40,120,.18)
endBtnShadow (dark)     0 1px 2px rgba(0,0,0,.4)
orb halo (listening)    0 0 0 10px rgba(0,108,255,0.20), 0 14px 32px rgba(0,108,255,0.20), inset 0 -10px 22px rgba(0,0,0,0.12)
```

## Assets
- No external image, icon, or font assets. All glyphs are Unicode (`⌕`, `✓`, `✎`, `☀`, `☾`, `⌄`, `›`, `‹`, `💬`, `⚡`).
- In production, swap glyphs for the codebase's icon library (SF Symbols on Apple platforms, Lucide / Heroicons on web). Suggested mapping:
  - `⌕` → `magnifying-glass` / `sf:magnifyingglass`
  - `✓` → `checkmark` / `lucide:check`
  - `✎` → `pencil` / `lucide:pencil`
  - `☀` / `☾` → `sun` / `moon`
  - `⌄` → `chevron-down`
  - `›` / `‹` → `chevron-right` / `chevron-left`
  - `💬` → `message-circle`
  - `⚡` → `bolt`
- The brand mark is a 22×22 rounded square with the blue gradient described above. A proper logo asset should replace it.

## Files in this bundle
- `VoiceRep.html` — entry. Hosts the design canvas with three artboards (desktop / tablet / mobile).
- `voicerep-app.jsx` — the full design spec as a React component tree (`VoiceRepApp`, `Orb`, `Bubble`, `ActionCard`, `EditableActionCard`, `QuickActions`, `Header`, `ThemeToggle`, `MobileTabBar`, plus the `LIGHT`/`DARK` palettes, `ACTION_TEMPLATES`, and the scripted `SCRIPT` demo turns).
- `design-canvas.jsx` — the pan/zoom canvas wrapper used to present the three layouts side-by-side. **Not part of the product** — it's just the presentation harness for this handoff. Do not ship.

## Implementation notes for the developer
- **Decompose into real components**: `<Orb>`, `<TranscriptBubble>`, `<ActionCard>`, `<EditableActionField>`, `<QuickActionsBar>`, `<Header>`, `<ThemeToggle>`, `<MobileTabBar>`. Use the codebase's primitive components (`Button`, `Pill`, `Card`, `Input`) where available — match these specs against them and adjust radii/sizes if the system has nearby tokens.
- **Theme**: prefer CSS custom properties on `<html data-theme="light|dark">` so palette swaps don't re-render the tree.
- **Voice integration**: this prototype does not capture audio. Wire `Orb` state to your speech-recognition lifecycle (`onstart` → listening, `onaudioend` → idle, TTS playback → speaking).
- **Accessibility**:
  - The orb is a button — keep `aria-label` reflecting current state.
  - User bubbles in edit mode should announce "editable text"; consider Esc to cancel.
  - Status pills should include sr-only text for color-blind users (the dot + label already pairs hue with text, which is good).
  - Theme toggle needs keyboard focus ring (the prototype suppresses outlines).
- **Performance**: scripted demo uses `setTimeout` chains — replace with real event streams. The transcript scroller pins to bottom on each append; replicate with a `useLayoutEffect` after layout.
- **Responsive breakpoints** (suggested):
  - `≥ 1024px` → desktop layout
  - `≥ 720px` → tablet layout
  - `< 720px` → mobile layout
