import { useEffect, useMemo, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer, Cell } from 'recharts';
import { api } from '../services/api.js';
import { PLATFORMS, color, name } from '../components/platforms.js';

const METRICS = { views: 'Views', likes: 'Likes', comments: 'Comments', shares: 'Shares', clicks: 'Clicks', sessions: 'Sessions', followers: 'Followers' };
const fmt = (n) => Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
const label = (iso, range) => {
  const d = new Date(iso);
  if (range === 'year') return String(d.getUTCFullYear());
  if (range === 'month') return d.toLocaleDateString('en', { month: 'short', year: '2-digit', timeZone: 'UTC' });
  return d.toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
};

export default function Dashboard({ goToAccounts }) {
  const [range, setRange] = useState('day');
  const [platform, setPlatform] = useState('');
  const [metric, setMetric] = useState('views');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    api.overview({ range, ...(platform ? { platform } : {}) }).then((r) => setData(r.data)).catch((e) => setError(e.message));
  }, [range, platform]);

  const platformsInData = useMemo(() => Object.keys(data?.totals.byPlatform || {}), [data]);

  const trend = useMemo(() => {
    if (!data) return [];
    const map = {};
    for (const r of data.rows) (map[r.bucket] ||= { bucket: r.bucket, label: label(r.bucket, range) })[r.platform] = r[metric];
    return Object.values(map);
  }, [data, metric, range]);

  const compare = platformsInData.map((p) => ({ platform: p, name: name(p), value: data.totals.byPlatform[p][metric] }));
  const o = data?.totals.overall;
  const select = 'border border-slate-300 rounded px-2 py-1.5 bg-white text-sm';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold mr-auto">Social performance</h1>
        <select className={select} value={range} onChange={(e) => setRange(e.target.value)} aria-label="Group by">
          <option value="day">Daily (30 days)</option><option value="week">Weekly (12 weeks)</option>
          <option value="month">Monthly (12 months)</option><option value="year">Yearly (3 years)</option>
        </select>
        <select className={select} value={platform} onChange={(e) => setPlatform(e.target.value)} aria-label="Platform">
          <option value="">All platforms</option>
          {Object.entries(PLATFORMS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
        </select>
      </div>

      {error && <p className="bg-red-50 text-red-800 text-sm rounded px-3 py-2">{error}</p>}

      {data && !data.rows.length && (
        <div className="bg-white border border-dashed border-slate-300 rounded-lg p-8 text-center">
          <p className="font-medium">No data in this period yet</p>
          <p className="text-slate-500 text-sm mt-1">Add an account and sync it to see numbers here.</p>
          <button onClick={goToAccounts} className="mt-3 text-blue-700 hover:underline text-sm">Go to Accounts</button>
        </div>
      )}

      {o && data.rows.length > 0 && <>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[['Views', o.views], ['Likes', o.likes], ['Comments', o.comments], ['Shares', o.shares], ['Clicks', o.clicks], ['Followers', o.followers]].map(([t, v]) => (
            <div key={t} className="bg-white border border-slate-200 rounded-lg p-4">
              <p className="text-sm text-slate-500">{t}</p>
              <p className="text-2xl font-bold tabular-nums">{fmt(v)}</p>
            </div>
          ))}
        </div>

        <section className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-semibold">Trend by platform</h2>
            <div className="flex flex-wrap gap-1">
              {Object.entries(METRICS).map(([k, v]) => (
                <button key={k} onClick={() => setMetric(k)}
                  className={`text-xs px-2.5 py-1 rounded-full border ${metric === k ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 text-slate-600 hover:bg-slate-100'}`}>{v}</button>
              ))}
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" fontSize={12} /><YAxis fontSize={12} tickFormatter={fmt} />
                <Tooltip formatter={(v) => fmt(v)} /><Legend formatter={name} />
                {platformsInData.map((p) => <Line key={p} type="monotone" dataKey={p} stroke={color(p)} strokeWidth={2} dot={false} connectNulls />)}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="grid lg:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="font-semibold mb-4">Platform comparison · {METRICS[metric]}</h2>
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={compare}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} tickFormatter={fmt} />
                  <Tooltip formatter={(v) => fmt(v)} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {compare.map((c) => <Cell key={c.platform} fill={color(c.platform)} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg p-5 overflow-x-auto">
            <h2 className="font-semibold mb-4">Totals for this period</h2>
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500 border-b border-slate-200">
                <th className="py-2 pr-3 font-medium">Platform</th><th className="pr-3 font-medium text-right">Views</th><th className="pr-3 font-medium text-right">Likes</th>
                <th className="pr-3 font-medium text-right">Followers</th><th className="font-medium text-right">Engagement</th>
              </tr></thead>
              <tbody>
                {platformsInData.map((p) => { const t = data.totals.byPlatform[p]; return (
                  <tr key={p} className="border-b border-slate-100 last:border-0">
                    <td className="py-2 pr-3"><span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ background: color(p) }} />{name(p)}</td>
                    <td className="pr-3 text-right tabular-nums">{fmt(t.views)}</td><td className="pr-3 text-right tabular-nums">{fmt(t.likes)}</td>
                    <td className="pr-3 text-right tabular-nums">{fmt(t.followers)}</td><td className="text-right tabular-nums">{t.engagementRate}%</td>
                  </tr>); })}
              </tbody>
            </table>
          </section>
        </div>
      </>}
    </div>
  );
}
