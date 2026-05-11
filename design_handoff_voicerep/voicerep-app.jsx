// VoiceRep — voice-first sales assistant
// One <VoiceRepApp layout="desktop|tablet|mobile" /> renders all three forms.
// Light & dark themes share structure; palette is swapped via a tiny shared store.

// ─────────────────────────────────────────────────────────────
// Palettes
// ─────────────────────────────────────────────────────────────
const LIGHT = {
  bg: '#FBFBFD',
  surface: '#FFFFFF',
  surfaceAlt: '#F2F2F7',
  surfaceAlt2: '#F5F5F7',
  surfaceRaised: '#FFFFFF',
  hairline: 'rgba(60,60,67,0.10)',
  hairlineSoft: 'rgba(60,60,67,0.06)',
  text: '#1D1D1F',
  text2: '#3C3C43',
  text3: '#6E6E73',
  text4: '#8E8E93',
  blue: '#007AFF',
  blueDeep: '#0040DD',
  blueSoft: '#5AA9FF',
  blueTint: '#DCEBFE',
  blueTintEdge: 'rgba(0,122,255,0.18)',
  userBubbleBg: '#DCEBFE',
  userBubbleFg: '#1D1D1F',
  userBubbleEdge: 'rgba(0,122,255,0.18)',
  aiBubbleBg: '#F2F2F7',
  aiBubbleFg: '#1D1D1F',
  green: '#34C759',
  amber: '#FF9F0A',
  red: '#FF3B30',
  successBg: 'rgba(52,199,89,0.07)',
  successFg: '#1F7A3A',
  pendingBg: 'rgba(255,159,10,0.14)',
  pendingFg: '#8A5A00',
  errorBg: 'rgba(255,59,48,0.12)',
  errorFg: '#A1271E',
  recBg: 'rgba(255,59,48,0.10)',
  recFg: '#A1271E',
  glassBg: 'rgba(251,251,253,0.72)',
  bottomBarBg: 'rgba(255,255,255,0.86)',
  chipBg: 'rgba(0,122,255,.12)',
  argChipBg: '#F2F2F7',
  cardShadow: '0 1px 2px rgba(0,0,0,0.04), 0 6px 18px rgba(20,20,30,0.04)',
  pillRing: '0 1px 2px rgba(0,0,0,.04), 0 0 0 1px rgba(60,60,67,.08)',
  endBtnShadow: '0 1px 2px rgba(0,40,120,.18)',
  bezelInk: '#0a0a0a',
};

const DARK = {
  bg: '#0B0B0D',
  surface: '#1C1C1E',
  surfaceAlt: '#2C2C2E',
  surfaceAlt2: '#3A3A3C',
  surfaceRaised: '#242426',
  hairline: 'rgba(255,255,255,0.10)',
  hairlineSoft: 'rgba(255,255,255,0.06)',
  text: '#F2F2F7',
  text2: '#E5E5EA',
  text3: '#AEAEB2',
  text4: '#8E8E93',
  blue: '#0A84FF',
  blueDeep: '#0040DD',
  blueSoft: '#5AA9FF',
  blueTint: '#1F3A5F',
  blueTintEdge: 'rgba(10,132,255,0.45)',
  userBubbleBg: '#0A84FF',
  userBubbleFg: '#FFFFFF',
  userBubbleEdge: 'rgba(255,255,255,0.06)',
  aiBubbleBg: '#2C2C2E',
  aiBubbleFg: '#F2F2F7',
  green: '#30D158',
  amber: '#FF9F0A',
  red: '#FF453A',
  successBg: 'rgba(48,209,88,0.16)',
  successFg: '#7CE0A1',
  pendingBg: 'rgba(255,159,10,0.20)',
  pendingFg: '#FFC462',
  errorBg: 'rgba(255,69,58,0.20)',
  errorFg: '#FF8A80',
  recBg: 'rgba(255,69,58,0.18)',
  recFg: '#FF8A80',
  glassBg: 'rgba(20,20,22,0.72)',
  bottomBarBg: 'rgba(20,20,22,0.86)',
  chipBg: 'rgba(10,132,255,.22)',
  argChipBg: '#2C2C2E',
  cardShadow: '0 1px 2px rgba(0,0,0,0.45), 0 6px 18px rgba(0,0,0,0.30)',
  pillRing: '0 1px 2px rgba(0,0,0,.30), 0 0 0 1px rgba(255,255,255,.08)',
  endBtnShadow: '0 1px 2px rgba(0,0,0,.4)',
  bezelInk: '#000000',
};

const PALETTES = { light: LIGHT, dark: DARK };
const VR_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", system-ui, sans-serif';
const VR_MONO = '"SF Mono", "JetBrains Mono", Menlo, ui-monospace, monospace';

// Shared store so all three artboards toggle together.
const themeStore = (() => {
  let theme = 'light';
  const listeners = new Set();
  return {
    get: () => theme,
    set: (t) => { if (t !== theme) { theme = t; listeners.forEach(l => l(t)); } },
    sub: (l) => { listeners.add(l); return () => listeners.delete(l); },
  };
})();

function useTheme() {
  const [theme, setTheme] = React.useState(themeStore.get());
  React.useEffect(() => themeStore.sub(setTheme), []);
  return [theme, themeStore.set];
}

// ─────────────────────────────────────────────────────────────
// Scripted conversation
// ─────────────────────────────────────────────────────────────
const SCRIPT = [
  { kind: 'msg', who: 'user', t: '2:14 PM',
    text: 'Capture notes from my call with Jane Cooper at Acme.' },
  { kind: 'msg', who: 'ai', t: '2:14 PM',
    text: 'Got it — Jane Cooper, VP Operations at Acme Industries. What were the highlights?' },
  { kind: 'tool', t: '2:14 PM', status: 'success', name: 'lookup_account',
    args: { account: 'Acme Industries', contact: 'Jane Cooper' },
    result: '1 match · ARR $480K · Renewal Sep 2026' },
  { kind: 'msg', who: 'user', t: '2:15 PM',
    text: 'She wants to expand to three more sites. Budget is approved for Q3 and she\u2019s pushing internally for a multi-year deal.' },
  { kind: 'msg', who: 'ai', t: '2:15 PM',
    text: 'Logging that to the account timeline. Want me to draft a follow-up summary for her too?' },
  { kind: 'tool', t: '2:15 PM', status: 'success', name: 'create_note',
    args: { account: 'Acme Industries', tags: ['expansion','q3','multi-year'] },
    result: 'Note #N-4821 saved to timeline' },
  { kind: 'msg', who: 'user', t: '2:15 PM',
    text: 'Yes — and schedule a follow-up demo next Tuesday at 10 AM Pacific.' },
  { kind: 'tool', t: '2:15 PM', status: 'pending', name: 'schedule_meeting',
    args: { with: 'jane.cooper@acme.com', when: '2026-05-19T10:00-07:00', duration: '45m' },
    result: null },
  { kind: 'msg', who: 'ai', t: '2:16 PM',
    text: 'Holding 10:00–10:45 PT Tuesday. Sending the invite with a recap and the multi-site pricing one-pager.' },
];

// ─────────────────────────────────────────────────────────────
// Action templates — what the three quick actions produce
// ─────────────────────────────────────────────────────────────
const NOW_TIME = () => {
  const d = new Date();
  let h = d.getHours(), m = d.getMinutes();
  const ap = h >= 12 ? 'PM' : 'AM';
  h = ((h + 11) % 12) + 1;
  return `${h}:${String(m).padStart(2,'0')} ${ap}`;
};

const ACTION_TEMPLATES = {
  search_context: {
    glyph: '⌕',
    title: 'Search customer & context',
    defaults: { query: 'Acme Industries — recent activity, contracts, open opps' },
    fields: [
      { key: 'query', label: 'Query', type: 'text', placeholder: 'Account, contact, opportunity…' },
    ],
    runLabel: 'Search',
    onRun: (args) => ({
      status: 'success',
      result: 'Found 3 records · 1 account · 2 opportunities',
      details: [
        ['Account',  'Acme Industries · 480K ARR · Renewal Sep 2026'],
        ['Contact',  'Jane Cooper · VP Operations · jane.cooper@acme.com'],
        ['Stage',    'Expansion — 3 sites · budget approved Q3'],
        ['Contract', 'MSA-2024-09 · 2-yr · auto-renew on'],
        ['Last touch', 'Today · post-call notes'],
      ],
    }),
  },
  create_task: {
    glyph: '✓',
    title: 'New follow-up task',
    defaults: {
      title: 'Send multi-site pricing one-pager to Jane',
      due: 'Tue May 19, 2026 · 9:00 AM',
      owner: 'You',
      priority: 'High',
      related: 'Acme Industries',
    },
    fields: [
      { key: 'title',    label: 'Title',    type: 'text' },
      { key: 'due',      label: 'Due',      type: 'text', placeholder: 'Tue May 19, 2026' },
      { key: 'owner',    label: 'Owner',    type: 'text' },
      { key: 'priority', label: 'Priority', type: 'select', options: ['Low','Medium','High'] },
      { key: 'related',  label: 'Related',  type: 'text' },
    ],
    runLabel: 'Create task',
    onRun: (args) => ({
      status: 'success',
      result: `Task #T-${1000 + Math.floor(Math.random()*9000)} created · ${args.priority} · ${args.owner}`,
    }),
  },
  save_note: {
    glyph: '✎',
    title: 'Save structured call note',
    defaults: {
      account: 'Acme Industries',
      contact: 'Jane Cooper',
      summary: 'Q3 expansion to 3 sites; budget approved. Jane is pushing internally for a multi-year deal — wants pricing one-pager and a multi-site demo.',
      next_step: 'Demo Tue May 19, 10:00 AM PT',
      tags: ['expansion','q3','multi-year'],
    },
    fields: [
      { key: 'account',   label: 'Account',   type: 'text' },
      { key: 'contact',   label: 'Contact',   type: 'text' },
      { key: 'summary',   label: 'Summary',   type: 'textarea' },
      { key: 'next_step', label: 'Next step', type: 'text' },
      { key: 'tags',      label: 'Tags',      type: 'chips' },
    ],
    runLabel: 'Save to CRM',
    onRun: (args) => ({
      status: 'success',
      result: `Note #N-${4800 + Math.floor(Math.random()*200)} saved to ${args.account} · ${args.tags.length} tags`,
    }),
  },
};

// ─────────────────────────────────────────────────────────────
// Voice Orb
// ─────────────────────────────────────────────────────────────
function Orb({ state, size = 120, onClick }) {
  const [theme] = useTheme();
  const VR = PALETTES[theme];

  const idleEdge = theme === 'dark' ? '#1E66E0' : '#3B8BFF';
  const palette = state === 'listening'
    ? { core: '#0A6CFF', edge: '#0040DD', halo: 'rgba(0,108,255,0.20)' }
    : state === 'speaking'
    ? { core: theme === 'dark' ? '#30D158' : '#34C759', edge: '#1F9D4A', halo: 'rgba(52,199,89,0.20)' }
    : { core: theme === 'dark' ? '#3F7BCE' : '#7AB6FF', edge: idleEdge, halo: theme === 'dark' ? 'rgba(63,123,206,0.18)' : 'rgba(122,182,255,0.16)' };
  const label = state === 'listening' ? 'Listening' : state === 'speaking' ? 'Speaking' : 'Tap to talk';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <button
        onClick={onClick}
        aria-label={label}
        style={{
          width: size, height: size, borderRadius: '50%', border: 'none', padding: 0, cursor: 'pointer',
          background: `radial-gradient(circle at 35% 30%, #ffffff44, transparent 55%), radial-gradient(circle at 50% 60%, ${palette.core}, ${palette.edge})`,
          boxShadow: `0 0 0 10px ${palette.halo}, 0 14px 32px ${palette.halo}, inset 0 -10px 22px rgba(0,0,0,0.12)`,
          transform: state === 'idle' ? 'scale(1)' : 'scale(1.04)',
          transition: 'transform 600ms cubic-bezier(.4,0,.2,1), box-shadow 400ms ease, background 400ms ease',
          animation: state !== 'idle' ? 'vr-breathe 2.4s ease-in-out infinite' : 'none',
        }}
      />
      <div style={{
        font: `500 13px/1 ${VR_FONT}`, color: VR.text3, letterSpacing: 0.1,
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        {state !== 'idle' && (
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: state === 'speaking' ? VR.green : VR.blue,
            boxShadow: `0 0 0 4px ${state === 'speaking' ? 'rgba(52,199,89,.18)' : 'rgba(0,122,255,.18)'}`,
          }} />
        )}
        {label}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Transcript bubble
// ─────────────────────────────────────────────────────────────
function Bubble({ who, text, t, onEdit, editing, onChange, onCommit }) {
  const [theme] = useTheme();
  const VR = PALETTES[theme];
  const isUser = who === 'user';
  const align = isUser ? 'flex-end' : 'flex-start';
  const bg = isUser ? VR.userBubbleBg : VR.aiBubbleBg;
  const fg = isUser ? VR.userBubbleFg : VR.aiBubbleFg;
  const radius = isUser ? '20px 20px 6px 20px' : '20px 20px 20px 6px';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: align, gap: 4, maxWidth: '78%', alignSelf: align }}>
      <div
        onClick={isUser && !editing ? onEdit : undefined}
        title={isUser && !editing ? 'Tap to edit' : undefined}
        style={{
          background: bg, color: fg, padding: '10px 14px', borderRadius: radius,
          font: `400 15.5px/1.42 ${VR_FONT}`, letterSpacing: -0.01,
          boxShadow: isUser && theme === 'light' ? `inset 0 0 0 1px ${VR.userBubbleEdge}` : 'none',
          cursor: isUser && !editing ? 'text' : 'default',
          position: 'relative',
        }}
      >
        {editing ? (
          <textarea
            autoFocus
            value={text}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onCommit}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || !e.shiftKey)) { e.preventDefault(); onCommit(); } }}
            style={{
              width: '100%', minWidth: 240, minHeight: 48, resize: 'vertical',
              background: 'transparent', border: 'none', outline: 'none', color: fg,
              font: 'inherit', padding: 0,
            }}
          />
        ) : text}
      </div>
      <div style={{
        font: `400 11px/1 ${VR_FONT}`, color: VR.text4,
        display: 'flex', gap: 6, alignItems: 'center', paddingInline: 4,
      }}>
        <span>{t}</span>
        {isUser && !editing && <span style={{ opacity: .65 }}>· Tap to edit</span>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Action Feed
// ─────────────────────────────────────────────────────────────
function StatusPill({ status }) {
  const [theme] = useTheme();
  const VR = PALETTES[theme];
  const map = {
    pending: { label: 'Pending',  fg: VR.pendingFg, bg: VR.pendingBg, dot: VR.amber },
    success: { label: 'Complete', fg: VR.successFg, bg: VR.successBg, dot: VR.green },
    error:   { label: 'Failed',   fg: VR.errorFg,   bg: VR.errorBg,   dot: VR.red },
  };
  const s = map[status] || map.pending;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '3px 9px 3px 8px', borderRadius: 999,
      background: s.bg, color: s.fg,
      font: `590 11px/1 ${VR_FONT}`, letterSpacing: 0.2,
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%', background: s.dot,
        boxShadow: status === 'pending' ? `0 0 0 3px rgba(255,159,10,.18)` : 'none',
        animation: status === 'pending' ? 'vr-pulse 1.4s ease-in-out infinite' : 'none',
      }} />
      {s.label}
    </span>
  );
}

function ActionCard({ tool, defaultOpen = true }) {
  const [theme] = useTheme();
  const VR = PALETTES[theme];
  const [open, setOpen] = React.useState(defaultOpen);
  const argEntries = Object.entries(tool.args);
  return (
    <div style={{
      background: VR.surface, borderRadius: 14,
      boxShadow: VR.cardShadow,
      overflow: 'hidden',
    }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          all: 'unset', display: 'flex', alignItems: 'center', gap: 10, width: '100%',
          padding: '12px 14px', cursor: 'pointer', boxSizing: 'border-box',
        }}
      >
        <span style={{
          width: 26, height: 26, borderRadius: 7, background: VR.surfaceAlt,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          color: VR.blue, font: `600 13px/1 ${VR_MONO}`,
        }}>
          {tool.name.split('_').map(w => w[0]).join('').toUpperCase()}
        </span>
        <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ font: `590 13.5px/1.2 ${VR_FONT}`, color: VR.text, letterSpacing: -0.01 }}>
            {tool.name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
          </span>
          <span style={{ font: `400 11.5px/1.2 ${VR_FONT}`, color: VR.text4 }}>{tool.t}</span>
        </span>
        <StatusPill status={tool.status} />
        <span style={{
          width: 22, height: 22, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          color: VR.text4, transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform .18s',
          font: '600 11px/1 system-ui',
        }}>⌄</span>
      </button>
      {open && (
        <div style={{ padding: '4px 14px 14px', borderTop: `1px solid ${VR.hairlineSoft}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 10 }}>
            {argEntries.map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
                <span style={{ font: `500 11.5px/1.4 ${VR_FONT}`, color: VR.text4, minWidth: 78, flex: '0 0 auto', letterSpacing: 0.05 }}>{k}</span>
                <span style={{
                  font: `500 12px/1.5 ${VR_MONO}`, color: VR.text,
                  background: VR.argChipBg, padding: '2px 7px', borderRadius: 6,
                  wordBreak: 'break-word',
                }}>
                  {Array.isArray(v) ? v.join(', ') : String(v)}
                </span>
              </div>
            ))}
          </div>
          {tool.result && (
            <div style={{
              font: `400 12.5px/1.4 ${VR_FONT}`, color: VR.successFg,
              background: VR.successBg, padding: '8px 10px', borderRadius: 8,
              display: 'flex', gap: 8, alignItems: 'flex-start',
            }}>
              <span style={{ color: VR.green, font: '700 12px/1.4 system-ui' }}>✓</span>
              <span>{tool.result}</span>
            </div>
          )}
          {tool.status === 'pending' && (
            <div style={{
              font: `400 12.5px/1.4 ${VR_FONT}`, color: VR.text3,
              padding: '6px 2px', display: 'flex', gap: 8, alignItems: 'center',
            }}>
              <span style={{
                width: 12, height: 12, borderRadius: '50%',
                border: `2px solid ${VR.surfaceAlt}`, borderTopColor: VR.amber,
                animation: 'vr-spin 0.9s linear infinite', display: 'inline-block',
              }} />
              Awaiting confirmation
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Editable action card (user-driven: search / task / note)
// ─────────────────────────────────────────────────────────────
function EditableActionCard({ action, onChange, onRun, onRemove }) {
  const [theme] = useTheme();
  const VR = PALETTES[theme];
  const tpl = ACTION_TEMPLATES[action.name];
  const editable = action.status === 'draft';
  const inputStyle = {
    width: '100%', boxSizing: 'border-box',
    background: VR.argChipBg, color: VR.text,
    border: 'none', outline: 'none',
    padding: '6px 9px', borderRadius: 7,
    font: `500 12.5px/1.45 ${VR_MONO}`,
    boxShadow: `inset 0 0 0 1px ${VR.hairlineSoft}`,
  };
  const setField = (k, v) => onChange({ ...action.args, [k]: v });

  return (
    <div style={{
      background: VR.surface, borderRadius: 14,
      boxShadow: VR.cardShadow,
      overflow: 'hidden',
      outline: editable ? `1.5px solid ${VR.blueTintEdge}` : 'none',
      outlineOffset: -1.5,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px' }}>
        <span style={{
          width: 26, height: 26, borderRadius: 7, background: VR.surfaceAlt,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          color: VR.blue, font: `600 14px/1 ${VR_FONT}`,
        }}>{tpl.glyph}</span>
        <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ font: `590 13.5px/1.2 ${VR_FONT}`, color: VR.text, letterSpacing: -0.01 }}>
            {tpl.title}
          </span>
          <span style={{ font: `400 11.5px/1.2 ${VR_FONT}`, color: VR.text4 }}>{action.t}</span>
        </span>
        <StatusPill status={editable ? 'pending' : action.status} />
      </div>

      <div style={{ padding: '4px 14px 14px', borderTop: `1px solid ${VR.hairlineSoft}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 10 }}>
          {tpl.fields.map((f) => {
            const v = action.args[f.key];
            return (
              <div key={f.key} style={{ display: 'flex', gap: 10, alignItems: f.type === 'textarea' ? 'flex-start' : 'baseline' }}>
                <span style={{ font: `500 11.5px/1.6 ${VR_FONT}`, color: VR.text4, minWidth: 78, flex: '0 0 auto', letterSpacing: 0.05 }}>{f.label}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  {!editable ? (
                    <span style={{
                      font: `500 12px/1.5 ${VR_MONO}`, color: VR.text,
                      background: VR.argChipBg, padding: '2px 7px', borderRadius: 6,
                      wordBreak: 'break-word', display: 'inline-block',
                    }}>{Array.isArray(v) ? v.join(', ') : String(v)}</span>
                  ) : f.type === 'textarea' ? (
                    <textarea rows={3} value={v} onChange={(e) => setField(f.key, e.target.value)}
                      placeholder={f.placeholder} style={{ ...inputStyle, resize: 'vertical' }} />
                  ) : f.type === 'select' ? (
                    <select value={v} onChange={(e) => setField(f.key, e.target.value)} style={inputStyle}>
                      {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : f.type === 'chips' ? (
                    <input
                      type="text" value={Array.isArray(v) ? v.join(', ') : v}
                      onChange={(e) => setField(f.key, e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                      placeholder={f.placeholder || 'comma, separated'}
                      style={inputStyle}
                    />
                  ) : (
                    <input type="text" value={v} onChange={(e) => setField(f.key, e.target.value)}
                      placeholder={f.placeholder} style={inputStyle} />
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {action.status !== 'draft' && action.result && (
          <div style={{
            font: `400 12.5px/1.4 ${VR_FONT}`, color: VR.successFg,
            background: VR.successBg, padding: '8px 10px', borderRadius: 8,
            display: 'flex', gap: 8, alignItems: 'flex-start',
          }}>
            <span style={{ color: VR.green, font: '700 12px/1.4 system-ui' }}>✓</span>
            <span>{action.result}</span>
          </div>
        )}

        {action.details && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 10px', borderRadius: 8, background: VR.surfaceAlt }}>
            {action.details.map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 8, font: `400 12px/1.45 ${VR_FONT}` }}>
                <span style={{ color: VR.text4, minWidth: 76, flex: '0 0 auto' }}>{k}</span>
                <span style={{ color: VR.text }}>{v}</span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', paddingTop: 2 }}>
          {editable ? (
            <>
              <button onClick={onRemove} style={{
                all: 'unset', cursor: 'pointer', padding: '6px 12px', borderRadius: 999,
                color: VR.text3, font: `590 12px/1 ${VR_FONT}`,
              }}>Cancel</button>
              <button onClick={onRun} style={{
                all: 'unset', cursor: 'pointer', padding: '6px 14px', borderRadius: 999,
                background: VR.blue, color: '#fff', font: `590 12px/1 ${VR_FONT}`,
                boxShadow: VR.endBtnShadow,
              }}>{tpl.runLabel}</button>
            </>
          ) : (
            <button onClick={onRemove} style={{
              all: 'unset', cursor: 'pointer', padding: '6px 12px', borderRadius: 999,
              color: VR.text3, font: `590 12px/1 ${VR_FONT}`,
            }}>Dismiss</button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Quick action chips
// ─────────────────────────────────────────────────────────────
function QuickActions({ onPick }) {
  const [theme] = useTheme();
  const VR = PALETTES[theme];
  const items = [
    { id: 'search_context', label: 'Search context', glyph: '⌕' },
    { id: 'create_task',    label: 'Follow up',  glyph: '✓' },
    { id: 'save_note',      label: 'Save note',      glyph: '✎' },
  ];
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
      {items.map(i => (
        <button key={i.id} onClick={() => onPick(i.id)} style={{
          all: 'unset', cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '7px 13px 7px 11px', borderRadius: 999,
          background: VR.surface, color: VR.text2,
          font: `590 12px/1 ${VR_FONT}`, letterSpacing: 0.05,
          boxShadow: VR.pillRing,
        }}>
          <span style={{ color: VR.blue, font: `600 13px/1 ${VR_FONT}` }}>{i.glyph}</span>
          {i.label}
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Theme toggle (sun/moon segmented switch)
// ─────────────────────────────────────────────────────────────
function ThemeToggle({ compact }) {
  const [theme, setTheme] = useTheme();
  const VR = PALETTES[theme];
  const w = compact ? 52 : 58;
  const knob = compact ? 22 : 24;
  return (
    <button
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      style={{
        all: 'unset', cursor: 'pointer',
        width: w, height: knob + 4, borderRadius: 999,
        background: theme === 'dark' ? '#3A3A3C' : '#E5E5EA',
        position: 'relative', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.04)',
        transition: 'background .28s ease',
        display: 'inline-block', flexShrink: 0,
      }}
    >
      {/* sun + moon glyph backdrops */}
      <span style={{
        position: 'absolute', top: 0, bottom: 0, left: 6, display: 'flex', alignItems: 'center',
        font: '600 11px/1 system-ui', color: theme === 'light' ? '#8A5A00' : '#8E8E93',
        opacity: theme === 'light' ? 1 : 0.5, transition: 'opacity .2s',
      }}>☀</span>
      <span style={{
        position: 'absolute', top: 0, bottom: 0, right: 6, display: 'flex', alignItems: 'center',
        font: '600 10px/1 system-ui', color: theme === 'dark' ? '#E5E5EA' : '#8E8E93',
        opacity: theme === 'dark' ? 1 : 0.5, transition: 'opacity .2s',
      }}>☾</span>
      <span style={{
        position: 'absolute', top: 2, left: theme === 'dark' ? (w - knob - 2) : 2,
        width: knob, height: knob, borderRadius: '50%',
        background: '#FFFFFF',
        boxShadow: '0 1px 2px rgba(0,0,0,.20), 0 2px 6px rgba(0,0,0,.10)',
        transition: 'left .28s cubic-bezier(.4,0,.2,1), background .2s',
      }} />
    </button>
  );
}

// ─────────────────────────────────────────────────────────────
// Header
// ─────────────────────────────────────────────────────────────
function Header({ recording, elapsed, compact, onEnd }) {
  const [theme] = useTheme();
  const VR = PALETTES[theme];
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: compact ? '10px 16px' : '14px 24px',
      borderBottom: `1px solid ${VR.hairlineSoft}`,
      background: VR.glassBg, backdropFilter: 'saturate(180%) blur(20px)',
      WebkitBackdropFilter: 'saturate(180%) blur(20px)',
      flex: '0 0 auto',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <span style={{
          width: 22, height: 22, borderRadius: 6,
          background: `linear-gradient(180deg, #5AA9FF, #007AFF)`,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,.4), 0 1px 2px rgba(0,40,120,.18)',
          flexShrink: 0,
        }} />
        <span style={{ font: `600 ${compact ? 15 : 16}px/1 ${VR_FONT}`, color: VR.text, letterSpacing: -0.2 }}>VoiceRep</span>
        <span style={{ font: `400 ${compact ? 12 : 13}px/1 ${VR_FONT}`, color: VR.text4, marginLeft: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {compact ? 'Acme · Cooper' : 'Acme Industries · Jane Cooper'}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: compact ? 8 : 10 }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '4px 10px 4px 8px', borderRadius: 999,
          background: recording ? VR.recBg : VR.surfaceAlt,
          color: recording ? VR.recFg : VR.text3,
          font: `590 11.5px/1 ${VR_FONT}`, letterSpacing: 0.2,
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: recording ? VR.red : VR.text4,
            animation: recording ? 'vr-pulse 1.3s ease-in-out infinite' : 'none',
          }} />
          {recording ? `REC · ${elapsed}` : 'Idle'}
        </span>
        <ThemeToggle compact={compact} />
        <button
          onClick={onEnd}
          style={{
            all: 'unset', cursor: 'pointer',
            padding: '6px 12px', borderRadius: 999,
            background: VR.blue, color: '#fff',
            font: `590 12px/1 ${VR_FONT}`, letterSpacing: 0.1,
            boxShadow: VR.endBtnShadow,
          }}
        >
          End session
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main app
// ─────────────────────────────────────────────────────────────
function VoiceRepApp({ layout = 'desktop', autoplay = true }) {
  const [theme] = useTheme();
  const VR = PALETTES[theme];
  const [step, setStep] = React.useState(autoplay ? 0 : SCRIPT.length);
  const [orb, setOrb] = React.useState('listening');
  const [elapsed] = React.useState('02:34');
  const [editing, setEditing] = React.useState(null);
  const [drafts, setDrafts] = React.useState({});
  const [drawerOpen, setDrawerOpen] = React.useState(true);
  const [mobileTab, setMobileTab] = React.useState('chat');
  const [userActions, setUserActions] = React.useState([]);
  const userActionIdRef = React.useRef(1);
  const scrollerRef = React.useRef(null);
  const feedRef = React.useRef(null);

  React.useEffect(() => {
    if (!autoplay || step >= SCRIPT.length) return;
    const turn = SCRIPT[step];
    const delay = turn.kind === 'msg' ? (turn.who === 'user' ? 2200 : 2600) : 1400;
    const id = setTimeout(() => setStep(s => s + 1), delay);
    return () => clearTimeout(id);
  }, [step, autoplay]);

  React.useEffect(() => {
    if (step >= SCRIPT.length) { setOrb('idle'); return; }
    const turn = SCRIPT[step];
    if (turn.kind === 'msg') setOrb(turn.who === 'user' ? 'listening' : 'speaking');
    else setOrb('listening');
  }, [step]);

  React.useEffect(() => {
    if (scrollerRef.current) scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
    if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight;
  }, [step]);

  const visible = SCRIPT.slice(0, step + 1);
  const messages = visible.filter(t => t.kind === 'msg');
  const tools = visible.filter(t => t.kind === 'tool');

  const cycleOrb = () => {
    setOrb(o => o === 'idle' ? 'listening' : o === 'listening' ? 'speaking' : 'idle');
  };

  const restart = () => { setStep(0); setUserActions([]); };

  const openAction = (name) => {
    if (layout === 'mobile') setMobileTab('actions');
    if (layout === 'tablet') setDrawerOpen(true);
    const tpl = ACTION_TEMPLATES[name];
    const id = `u${userActionIdRef.current++}`;
    setUserActions(arr => [...arr, {
      id, name, status: 'draft',
      args: JSON.parse(JSON.stringify(tpl.defaults)),
      t: NOW_TIME(), result: null, details: null,
    }]);
  };
  const updateAction = (id, args) => setUserActions(arr => arr.map(a => a.id === id ? { ...a, args } : a));
  const runAction = (id) => setUserActions(arr => arr.map(a => {
    if (a.id !== id) return a;
    const out = ACTION_TEMPLATES[a.name].onRun(a.args);
    return { ...a, ...out };
  }));
  const removeAction = (id) => setUserActions(arr => arr.filter(a => a.id !== id));

  const orbSize = layout === 'mobile' ? 104 : layout === 'tablet' ? 112 : 124;

  const pillStyle = {
    all: 'unset', display: 'inline-flex', alignItems: 'center', cursor: 'pointer',
    padding: '6px 12px', borderRadius: 999, background: VR.surface,
    color: VR.text2, font: `500 12px/1 ${VR_FONT}`, letterSpacing: 0.05,
    boxShadow: VR.pillRing,
  };

  const OrbBlock = (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
      padding: layout === 'mobile' ? '18px 0 10px' : '24px 0 14px',
    }}>
      <Orb state={orb} size={orbSize} onClick={cycleOrb} />
      <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
        <button onClick={restart} style={pillStyle}>
          <span style={{ width: 7, height: 7, borderRadius: 1, background: VR.text3, marginRight: 6 }} />
          Restart
        </button>
        <button onClick={cycleOrb} style={pillStyle}>
          {orb === 'idle' ? 'Resume' : 'Pause'}
        </button>
      </div>
      <div style={{ marginTop: 4 }}>
        <QuickActions onPick={openAction} />
      </div>
    </div>
  );

  const TranscriptList = (
    <div
      ref={scrollerRef}
      style={{
        flex: 1, minHeight: 0, overflowY: 'auto',
        padding: layout === 'mobile' ? '8px 16px 80px' : '12px 32px 24px',
        display: 'flex', flexDirection: 'column', gap: 12, scrollBehavior: 'smooth',
      }}
    >
      <div style={{
        alignSelf: 'center', padding: '4px 10px', borderRadius: 999,
        background: VR.surfaceAlt, color: VR.text4, font: `500 11px/1 ${VR_FONT}`,
        letterSpacing: 0.4, marginBottom: 4,
      }}>POST-CALL · MAY 11, 2026</div>
      {messages.map((m) => {
        const idx = visible.indexOf(m);
        const text = drafts[idx] ?? m.text;
        const isEditing = editing === idx;
        return (
          <Bubble
            key={idx}
            who={m.who} text={text} t={m.t}
            editing={isEditing}
            onEdit={() => setEditing(idx)}
            onChange={(v) => setDrafts(d => ({ ...d, [idx]: v }))}
            onCommit={() => setEditing(null)}
          />
        );
      })}
      {step < SCRIPT.length && SCRIPT[step]?.kind === 'msg' && SCRIPT[step].who === 'ai' && (
        <div style={{ alignSelf: 'flex-start', display: 'flex', gap: 4, padding: '8px 14px', background: VR.aiBubbleBg, borderRadius: '20px 20px 20px 6px' }}>
          {[0,1,2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: VR.text4, animation: `vr-dots 1.2s ${i*0.15}s ease-in-out infinite` }} />)}
        </div>
      )}
    </div>
  );

  const FeedList = (
    <div
      ref={feedRef}
      style={{
        flex: 1, minHeight: 0, overflowY: 'auto',
        padding: layout === 'mobile' ? '12px 16px 80px' : '16px 22px 22px',
        display: 'flex', flexDirection: 'column', gap: 10,
      }}
    >
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '2px 2px 6px',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ font: `600 14px/1 ${VR_FONT}`, color: VR.text, letterSpacing: -0.1 }}>Agent Actions</span>
          <span style={{ font: `400 12px/1 ${VR_FONT}`, color: VR.text4 }}>
            {tools.length + userActions.length} {(tools.length + userActions.length) === 1 ? 'action' : 'actions'} this call
          </span>
        </div>
        <span style={{
          padding: '3px 8px', borderRadius: 999, background: VR.surfaceAlt,
          color: VR.text3, font: `590 11px/1 ${VR_FONT}`, letterSpacing: 0.2,
        }}>
          Auto-run
        </span>
      </div>
      {tools.length === 0 && userActions.length === 0 && (
        <div style={{
          padding: 24, borderRadius: 12, background: VR.surface,
          font: `400 13px/1.5 ${VR_FONT}`, color: VR.text4, textAlign: 'center',
        }}>
          Actions appear here as the assistant calls tools — or tap a quick action above.
        </div>
      )}
      {tools.map((tool, i) => <ActionCard key={visible.indexOf(tool)} tool={tool} defaultOpen={i === tools.length - 1} />)}
      {userActions.map((a) => (
        <EditableActionCard
          key={a.id} action={a}
          onChange={(args) => updateAction(a.id, args)}
          onRun={() => runAction(a.id)}
          onRemove={() => removeAction(a.id)}
        />
      ))}
    </div>
  );

  // ── Layouts ────────────────────────────────────────────────
  if (layout === 'mobile') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: VR.bg, font: VR_FONT, color: VR.text, position: 'relative' }}>
        <Header recording elapsed={elapsed} compact onEnd={restart} />
        {mobileTab === 'chat' ? (
          <>
            {OrbBlock}
            {TranscriptList}
          </>
        ) : FeedList}
        <MobileTabBar tab={mobileTab} setTab={setMobileTab} toolCount={tools.length} />
      </div>
    );
  }

  if (layout === 'tablet') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: VR.bg, font: VR_FONT, color: VR.text }}>
        <Header recording elapsed={elapsed} onEnd={restart} />
        <div style={{ flex: 1, minHeight: 0, display: 'flex', position: 'relative' }}>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', borderRight: `1px solid ${VR.hairlineSoft}` }}>
            {OrbBlock}
            {TranscriptList}
          </div>
          <div style={{
            width: drawerOpen ? 360 : 0, transition: 'width .28s cubic-bezier(.4,0,.2,1)',
            background: VR.bg, display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: '0 0 auto',
          }}>
            {drawerOpen && FeedList}
          </div>
          <button
            onClick={() => setDrawerOpen(o => !o)}
            aria-label={drawerOpen ? 'Collapse action feed' : 'Open action feed'}
            style={{
              position: 'absolute', top: 16, right: drawerOpen ? 372 : 12,
              transition: 'right .28s cubic-bezier(.4,0,.2,1)',
              width: 34, height: 34, borderRadius: 10, border: 'none', cursor: 'pointer',
              background: VR.surface, color: VR.text2, boxShadow: VR.cardShadow,
              font: '600 13px/1 system-ui',
            }}
          >{drawerOpen ? '›' : '‹'}</button>
        </div>
      </div>
    );
  }

  // desktop
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: VR.bg, font: VR_FONT, color: VR.text }}>
      <Header recording elapsed={elapsed} onEnd={restart} />
      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
        <div style={{ flex: '0 0 55%', display: 'flex', flexDirection: 'column', borderRight: `1px solid ${VR.hairlineSoft}` }}>
          {OrbBlock}
          {TranscriptList}
        </div>
        <div style={{ flex: '1 1 45%', display: 'flex', flexDirection: 'column', background: VR.bg }}>
          {FeedList}
        </div>
      </div>
    </div>
  );
}

function MobileTabBar({ tab, setTab, toolCount }) {
  const [theme] = useTheme();
  const VR = PALETTES[theme];
  const Tab = ({ id, label, badge, glyph }) => (
    <button
      onClick={() => setTab(id)}
      style={{
        all: 'unset', cursor: 'pointer', flex: 1, textAlign: 'center',
        padding: '12px 0 14px',
        color: tab === id ? VR.blue : VR.text3,
        font: `590 11.5px/1 ${VR_FONT}`, letterSpacing: 0.2,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
      }}
    >
      <span style={{
        width: 18, height: 18, borderRadius: 5,
        background: tab === id ? VR.chipBg : VR.surfaceAlt,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        font: `600 10px/1 ${VR_MONO}`,
        color: tab === id ? VR.blue : VR.text3,
        position: 'relative',
      }}>
        {glyph}
        {id === 'actions' && badge > 0 && (
          <span style={{
            position: 'absolute', top: -3, right: -6,
            minWidth: 14, height: 14, padding: '0 4px', borderRadius: 999,
            background: VR.red, color: '#fff',
            font: `700 9px/14px ${VR_FONT}`, textAlign: 'center',
          }}>{badge}</span>
        )}
      </span>
      {label}
    </button>
  );
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0,
      display: 'flex', background: VR.bottomBarBg,
      backdropFilter: 'saturate(180%) blur(22px)', WebkitBackdropFilter: 'saturate(180%) blur(22px)',
      borderTop: `1px solid ${VR.hairlineSoft}`,
      paddingBottom: 6,
    }}>
      <Tab id="chat" label="Transcript" glyph="💬" />
      <Tab id="actions" label="Actions" badge={toolCount} glyph="⚡" />
    </div>
  );
}

// Bezel ink for the mobile artboard wrapper.
window.getVRBezel = () => PALETTES[themeStore.get()].bezelInk;
window.subscribeVRTheme = themeStore.sub;

Object.assign(window, { VoiceRepApp, useTheme, themeStore, PALETTES });
