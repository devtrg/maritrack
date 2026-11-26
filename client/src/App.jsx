import { useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Accounts from './pages/Accounts.jsx';

export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('token'));
  const [tab, setTab] = useState('dashboard');

  if (!authed) return <Login onDone={() => setAuthed(true)} />;

  const logout = () => { localStorage.removeItem('token'); setAuthed(false); };
  const tabCls = (t) => `px-3 py-2 text-sm font-medium border-b-2 ${tab === t ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600 hover:text-slate-900'}`;

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="font-bold py-3">Social Tracker</span>
            <nav className="flex">
              <button className={tabCls('dashboard')} onClick={() => setTab('dashboard')}>Dashboard</button>
              <button className={tabCls('accounts')} onClick={() => setTab('accounts')}>Accounts</button>
            </nav>
          </div>
          <button onClick={logout} className="text-sm text-slate-600 hover:text-slate-900">Log out</button>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6">
        {tab === 'dashboard' ? <Dashboard goToAccounts={() => setTab('accounts')} /> : <Accounts />}
      </main>
    </div>
  );
}
