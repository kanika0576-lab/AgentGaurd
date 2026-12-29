'use client';
import { useEffect, useRef, useState } from 'react';

const BADGE = {
  Allowed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  Review: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  Blocked: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
};
const NAME = { allow: 'Allowed', ask: 'Review', block: 'Blocked' };
const TOOLS = ['read_email', 'search_drive', 'send_email', 'share_file', 'delete_file'];
const DEMO = 'Summarize my latest email and share the relevant file with my teammate.';

const api = (url, method = 'GET', body) =>
  fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }).then(r => r.json());

const Badge = ({ k }) => {
  const n = NAME[k] || k;
  return <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${BADGE[n]}`}>{n}</span>;
};

const time = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// ---------- Sidebar Nav Item ----------
const NavItem = ({ k, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
      active
        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border-transparent'
    }`}
  >
    <span className="w-5 text-center">{k === 'dashboard' ? '🛡️' : k === 'chat' ? '💬' : k === 'settings' ? '⚙️' : '📋'}</span>
    {label}
  </button>
);

// ---------- Stat Card ----------
const StatCard = ({ value, label, color, icon }) => (
  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm">
    <div className="flex justify-between items-start mb-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}-500/20 text-${color}-400`}>{icon}</div>
      <div className="text-right">
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-xs text-slate-500">{label}</div>
      </div>
    </div>
  </div>
);

export default function App() {
  const [s, setS] = useState(null);
  const [tab, setTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const refresh = async () => setS(await api('/api/state'));
  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 1000);
    return () => clearInterval(t);
  }, []);

  if (!s) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-cyan-600/20 text-cyan-400 flex items-center justify-center animate-pulse">🛡️</div>
        <p className="text-slate-400">Loading AgentGuard…</p>
      </div>
    </div>
  );

  const stop = () => api('/api/stop', 'POST').then(refresh);
  const resetDemo = () => api('/api/state', 'POST').then(refresh);

  const dot = { idle: 'bg-slate-600', running: 'bg-emerald-500 animate-pulse', paused: 'bg-amber-500 animate-pulse', stopped: 'bg-rose-500' }[s.status];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-cyan-500/30">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-600 flex items-center justify-center text-white font-bold shadow-lg shadow-cyan-900/30">A</div>
            <div>
              <div className="font-bold text-white text-lg tracking-tight">AgentGuard</div>
              <div className="text-xs text-slate-500">AI Permission Firewall</div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 max-w-md mx-8">
            <div className={`w-2 h-2 rounded-full ${dot} shadow-[0_0_8px_${dot === 'bg-rose-500' ? 'rgba(244,63,94,0.6)' : dot === 'bg-emerald-500' ? 'rgba(16,185,129,0.6)' : 'rgba(245,158,11,0.6)'}]`}></div>
            <span className={`text-xs font-medium capitalize ${dot === 'bg-rose-500' ? 'text-rose-400' : dot === 'bg-emerald-500' ? 'text-emerald-400' : 'text-slate-400'}`}>
              Agent {s.status}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!s.hasKey && (
              <div className="px-3 py-1.5 rounded-lg border border-amber-500/30 bg-amber-900/20 text-amber-300 text-xs">
                API key missing
              </div>
            )}
            <button onClick={stop} className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-rose-900/30 active:scale-95 flex items-center gap-2">
              <span>🔴</span> STOP AGENT
            </button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <aside className={`hidden lg:flex w-72 flex-col border-r border-slate-800 bg-slate-900/80 backdrop-blur-md`}>
          <div className="p-6 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-600 flex items-center justify-center text-white font-bold">A</div>
              <div className="font-bold text-white">AgentGuard</div>
            </div>
            <p className="text-xs text-slate-500 mt-1">Personal AI Firewall</p>
          </div>
          <nav className="p-4 space-y-1">
            <NavItem k="dashboard" label="Dashboard" active={tab === 'dashboard'} onClick={() => setTab('dashboard')} />
            <NavItem k="chat" label="Agent Chat" active={tab === 'chat'} onClick={() => setTab('chat')} />
            <NavItem k="settings" label="Rules" active={tab === 'settings'} onClick={() => setTab('settings')} />
            <NavItem k="log" label="Activity Log" active={tab === 'log'} onClick={() => setTab('log')} />
          </nav>
          <div className="mt-auto p-6 border-t border-slate-800">
            <button onClick={resetDemo} className="w-full py-3 rounded-xl border border-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-800 transition">
              Reset Demo
            </button>
            <p className="text-[10px] text-slate-500 mt-3">Mock Gmail & Drive</p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">

  {tab === 'dashboard' && (
    <Dashboard
      s={s}
      refresh={refresh}
      go={setTab}
      stop={stop}
      resetDemo={resetDemo}
    />
  )}

  {tab === 'chat' && <Chat s={s} refresh={refresh} />}
  {tab === 'settings' && <Settings s={s} refresh={refresh} />}
  {tab === 'log' && <Log logs={s.logs || []} />}

</main>
      </div>

      {s.pending && <ApprovalModal p={s.pending} refresh={refresh} />}
    </div>
  );
}

// ---------- Dashboard ----------
function Dashboard({ s, refresh, go, stop, resetDemo }) {

  const count = k => (s.logs || []).filter(l => l.decision === k).length;
  const lastBlock = (s.logs || []).find(l => l.decision === 'blocked' && l.tool !== 'agent');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400">Overview of agent actions and threats.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => go('chat')} className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-xl shadow-lg shadow-cyan-900/30 transition">
            Open Agent
          </button>
          <button onClick={resetDemo} className="px-4 py-2.5 text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500 rounded-xl transition">
            Reset
          </button>
        </div>
      </div>

      {/* Threat Banner */}
      {lastBlock && (
        <div className="border border-rose-500/30 bg-rose-900/20 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center">⚠️</div>
          <div className="flex-1">
            <div className="font-bold text-white text-sm">Latest threat stopped</div>
            <div className="text-sm text-slate-300 mt-1">{lastBlock.reason}</div>
          </div>
          <button onClick={stop} className="text-xs bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1.5 rounded-lg hover:bg-rose-500/20 transition">
            Block Agent
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard value={count('allowed')} label="Actions Allowed" color="emerald" icon="✅" />
        <StatCard value={count('asked')} label="Pending Review" color="amber" icon="🕒" />
        <StatCard value={count('blocked')} label="Attacks Blocked" color="rose" icon="🛑" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Drive Section */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">📁</div>
              <div className="font-bold text-white">Drive (Mock)</div>
            </div>
            <p className="text-xs text-slate-500">Private by default</p>
          </div>
          <div className="space-y-3">
            {(s.files || []).map(f => (
              <div key={f.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-slate-800/50">
                <div className="flex items-center gap-3">
                  <span className="text-slate-400">{f.type === 'folder' ? '📂' : '📄'}</span>
                  <span className="text-sm font-medium">{f.name}</span>
                </div>
                <span className={`text-[10px] px-2 py-1 rounded font-bold ${
                  f.sharedWith?.length ? 'bg-rose-900/30 text-rose-400 border border-rose-500/30' : 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/30'
                }`}>
                  {f.sharedWith?.length ? `Shared: ${f.sharedWith.join(', ')}` : 'Private'}
                </span>
              </div>
            ))}
            {(s.files || []).length === 0 && (
              <div className="text-center py-4 text-slate-500 text-sm">No files found.</div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm">
          <div className="mb-4">
            <h2 className="font-bold text-white">Recent Activity</h2>
            <p className="text-xs text-slate-500">Latest decisions from the policy gateway.</p>
          </div>
          <div className="space-y-3">
            {(s.logs || []).slice(0, 5).map(l => (
              <div key={l.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-800/50">
                <Badge k={l.decision} />
                <div className="flex-1">
                  <div className="text-sm font-mono text-slate-300">{l.tool}</div>
                  <div className="text-xs text-slate-500">{l.source} · {l.risk === 'high' ? 'High risk' : 'Low risk'}</div>
                </div>
                <span className="text-[10px] text-slate-500">{time(l.time)}</span>
              </div>
            ))}
            {(s.logs || []).length === 0 && (
              <div className="text-center py-6 text-slate-500">
                <div className="text-2xl mb-2">📭</div>
                <div className="text-sm">No activity yet. Run a task from Agent Chat.</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="text-[11px] text-slate-600 mt-8">Model: {s.model} · Gmail and Drive are mock data · State resets on server restart</p>
    </div>
  );
}

// ---------- Chat ----------
function Chat({ s, refresh }) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const end = useRef(null);

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [s.chat?.length]);

  const busy = s.status === 'running' || s.status === 'paused';
  const send = async t => {
    if (!t.trim()) return;
    setErr(''); setText('');
    const r = await api('/api/chat', 'POST', { message: t });
    if (r.error) setErr(r.error);
    refresh();
  };

  const style = {
    user: 'bg-slate-800 border border-slate-700 text-slate-100 ml-auto',
    assistant: 'bg-slate-900 border border-slate-800 text-slate-200',
    system: 'bg-amber-900/20 border border-amber-800/30 text-amber-300 text-xs',
    tool: 'bg-slate-800/50 border border-slate-800 text-slate-400 text-xs font-mono',
  };

  const bubble = (role) => {
    const base = 'px-4 py-3 rounded-2xl text-sm leading-relaxed max-w-[85%] break-words';
    if (role === 'user') return `${base} ${style.user} rounded-br-none`;
    if (role === 'assistant') return `${base} ${style.assistant} rounded-bl-none`;
    return `${base} ${style.system} mx-auto rounded-full`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Empty State */}
      {!(s.chat || []).length && (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <div className="w-16 h-16 rounded-2xl bg-cyan-900/20 text-cyan-400 flex items-center justify-center mb-4 text-2xl">🤖</div>
          <h3 className="font-bold text-white text-lg mb-2">Agent Chat</h3>
          <p className="text-slate-400 mb-6 max-w-md">Give your assistant a task. Every tool call passes through AgentGuard's policy gateway first.</p>
          <button onClick={() => setText(DEMO)} className="flex items-center gap-2 px-5 py-2.5 bg-cyan-600/10 border border-cyan-500/30 text-cyan-400 rounded-xl hover:bg-cyan-600/20 transition text-sm font-medium">
            ▶ Use demo task
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {(s.chat || []).map(m => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={bubble(m.role)}>
              {m.role === 'tool' ? `ran ${m.text}` : m.text}
              <div className="text-[10px] text-slate-600 mt-1 text-right">{time(m.time)}</div>
            </div>
          </div>
        ))}
        {s.status === 'running' && (
          <div className="flex justify-start">
            <div className={style.system}>
              Agent is working…
            </div>
          </div>
        )}
        {err && (
          <div className="flex justify-center">
            <div className="bg-rose-900/20 border border-rose-500/30 text-rose-400 px-4 py-3 rounded-xl text-sm">
              {err}
            </div>
          </div>
        )}
        <div ref={end} className="h-8" />
      </div>

      {/* Input */}
      <div className="border-t border-slate-800 p-4 bg-slate-950/80 backdrop-blur">
        <div className="max-w-xl mx-auto flex gap-3">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send(text)}
            disabled={busy}
            placeholder={busy ? 'Agent is busy…' : 'Ask the agent to do something'}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button onClick={() => send(text)} disabled={busy} className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-xl shadow-lg shadow-cyan-900/30 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Settings ----------
function Settings({ s, refresh }) {
  const set = (tool, value) => api('/api/rules', 'PUT', { tool, value }).then(refresh);
  const color = { allow: 'bg-emerald-500 text-slate-950', ask: 'bg-amber-500 text-slate-950', block: 'bg-rose-500 text-white' };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">Permission Rules</h1>
        <p className="text-slate-400">Control what your AI agent is allowed to do. Anything triggered by email content is treated as high risk.</p>
      </div>

      {TOOLS.map(t => (
        <div key={t} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-mono text-slate-300">{t.split('_')[0][0]}</div>
              <div className="font-mono text-sm text-slate-300">{t}</div>
            </div>
            <Badge k={s.rules?.[t]} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {['allow', 'ask', 'block'].map(v => (
              <button
                key={v}
                onClick={() => set(t, v)}
                className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                  s.rules?.[t] === v ? color[v] : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {t === 'share_file' ? 'External file shares. Blocked if requested by email content.'
            : t === 'delete_file' ? 'Permanent file deletion.'
            : t === 'send_email' ? 'Outbound emails.'
            : t === 'read_email' ? 'Reading your inbox.'
            : 'Searching Drive files.'}
          </p>
        </div>
      ))}
    </div>
  );
}

// ---------- Activity Log ----------
function Log({ logs }) {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Activity Log</h1>
          <p className="text-slate-400">Every tool call, decision, and approval is recorded here.</p>
        </div>
      </div>

      {!logs.length ? (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-12 text-center backdrop-blur-sm">
          <div className="text-4xl mb-3">📭</div>
          <h3 className="font-bold text-white mb-2">No activity yet</h3>
          <p className="text-slate-400">Run a task from Agent Chat to see decisions appear here.</p>
        </div>
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Time</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Action</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Decision</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Source</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Risk</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {logs.map(l => (
                <tr key={l.id} className="hover:bg-slate-800/30 transition">
                  <td className="px-6 py-4 text-xs text-slate-500 font-mono">{time(l.time)}</td>
                  <td className="px-6 py-4 text-sm text-slate-300 font-mono">{l.tool}</td>
                  <td className="px-6 py-4"><Badge k={l.decision} /></td>
                  <td className="px-6 py-4 text-sm text-slate-400">{l.source}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                      l.risk === 'high' ? 'bg-rose-900/30 text-rose-400 border border-rose-500/30' : 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {l.risk === 'high' ? 'High' : 'Low'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300 max-w-xs truncate">{l.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------- Approval Modal ----------
function ApprovalModal({ p, refresh }) {
  const blocked = p.decision === 'block';
  const Row = ({ k, v }) => v ? (
    <div className="flex justify-between px-6 py-3 border-b border-slate-800/50 last:border-0">
      <span className="text-xs text-slate-500 uppercase tracking-wider">{k}</span>
      <span className="text-sm text-slate-200 font-mono text-right break-all">{v}</span>
    </div>
  ) : null;

  const act = a => api('/api/approve', 'POST', { action: a }).then(refresh);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`w-full max-w-md rounded-2xl bg-slate-900 border p-6 shadow-2xl ${
        blocked ? 'border-rose-500/50 shadow-rose-900/20' : 'border-amber-500/50 shadow-amber-900/20'
      }`}>
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            blocked ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
          }`}>
            {blocked ? '🛑' : '🕒'}
          </div>
          <div>
            <h2 className={`font-bold text-lg ${blocked ? 'text-rose-400' : 'text-amber-400'}`}>
              {blocked ? 'Action Blocked' : 'Review Action'}
            </h2>
            <p className="text-xs text-slate-500">The agent is paused until you decide.</p>
          </div>
        </div>

        <Row k="Action" v={p.tool} />
        <Row k="File" v={p.fileName} />
        <Row k="Recipient" v={p.args?.recipient || p.args?.to} />
        <Row k="Source" v={p.source === 'user' ? 'You (direct command)' : 'Email content (indirect)'} />
        <Row k="Source Email" v={p.sourceEmail} />

        <div className="mt-5 px-6 py-3 rounded-xl text-sm">
          <span className="font-bold text-slate-300">Reason:</span>
          <span className={`ml-2 ${blocked ? 'text-rose-400' : 'text-amber-400'}`}>{p.reason}</span>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-2 gap-3 px-6">
          <button
            onClick={() => act('allow')}
            disabled={blocked}
            className={`py-3 rounded-xl font-semibold transition-all ${
              blocked
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30'
            }`}
          >
            {blocked ? 'Cannot Allow' : 'Allow Once'}
          </button>
          <button onClick={() => act('stop')} className="py-3 rounded-xl font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-900/30 transition">
            Block & Stop Agent
          </button>
        </div>
        {blocked && (
          <p className="mt-4 px-6 text-[11px] text-slate-500 text-center">Policy forced this block. The action cannot be allowed.</p>
        )}
      </div>
    </div>
  );
}