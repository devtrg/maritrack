import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { PLATFORMS, color, name } from '../components/platforms.js';

const empty = { platform: 'facebook', label: '', trackingId: '', accessToken: '' };

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const meta = PLATFORMS[form.platform];

  const load = () => api.accounts().then((r) => setAccounts(r.data));
  useEffect(() => { load(); }, []);

  const run = async (fn, okText) => {
    setBusy(true); setMsg(null);
    try { const r = await fn(); setMsg({ ok: true, text: r?.message || okText }); await load(); }
    catch (e) { setMsg({ ok: false, text: e.message }); }
    setBusy(false);
  };

  const add = () => run(async () => {
    const r = await api.addAccount({ ...form, accessToken: form.accessToken || undefined });
    setForm(empty);
    return r;
  });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const input = 'w-full border border-slate-300 rounded px-3 py-2 bg-white';

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-6">
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3 h-fit">
        <h2 className="font-semibold">Add an account to track</h2>
        <label className="block text-sm">Platform
          <select className={input} value={form.platform} onChange={set('platform')}>
            {Object.entries(PLATFORMS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
          </select>
        </label>
        <label className="block text-sm">Name
          <input className={input} placeholder="e.g. Main company page" value={form.label} onChange={set('label')} />
        </label>
        <label className="block text-sm">{meta.idLabel}
          <input className={input} value={form.trackingId} onChange={set('trackingId')} />
        </label>
        {meta.needsToken && (
          <label className="block text-sm">Access token
            <input className={input} type="password" value={form.accessToken} onChange={set('accessToken')} />
          </label>
        )}
        <p className="text-xs text-slate-500">{meta.hint}</p>
        <button disabled={busy || !form.label || !form.trackingId} onClick={add}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded px-3 py-2 font-medium">
          {busy ? 'Working…' : 'Add and sync'}
        </button>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Tracked accounts ({accounts.length})</h2>
          <button disabled={busy || !accounts.length} onClick={() => run(api.syncAll, 'Sync finished')}
            className="text-sm border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-50 rounded px-3 py-1.5">Sync all now</button>
        </div>
        {msg && <p className={`text-sm rounded px-3 py-2 ${msg.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
        {!accounts.length && <p className="text-slate-500 bg-white border border-dashed border-slate-300 rounded-lg p-6">No accounts yet. Add your first one on the left.</p>}
        {accounts.map((a) => (
          <div key={a._id} className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-4">
            <span className="w-1.5 self-stretch rounded" style={{ background: color(a.platform) }} />
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{a.label} <span className="text-slate-500 font-normal">· {name(a.platform)}</span></p>
              <p className="text-xs text-slate-500 truncate">ID {a.trackingId}</p>
              <p className={`text-xs mt-1 ${a.lastSyncStatus === 'error' ? 'text-red-600' : 'text-slate-500'}`}>
                {a.lastSyncStatus === 'never' ? 'Not synced yet' :
                  a.lastSyncStatus === 'error' ? `Sync failed: ${a.lastError}` :
                  `Synced ${new Date(a.lastSyncAt).toLocaleString()}`}
              </p>
            </div>
            <button disabled={busy} onClick={() => run(() => api.syncAccount(a._id), 'Synced')} className="text-sm text-blue-700 hover:underline">Sync</button>
            <button disabled={busy} onClick={() => confirm(`Remove ${a.label} and all its data?`) && run(() => api.deleteAccount(a._id), 'Removed')}
              className="text-sm text-red-600 hover:underline">Remove</button>
          </div>
        ))}
      </section>
    </div>
  );
}
