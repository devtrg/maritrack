import { useState } from 'react';
import { api } from '../services/api.js';

export default function Login({ onDone }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    try {
      const { data } = await api.login(email, password);
      localStorage.setItem('token', data.token);
      onDone();
    } catch (e) { setError(e.message); }
  };

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h1 className="text-xl font-bold">Log in to Social Tracker</h1>
        <input className="w-full border border-slate-300 rounded px-3 py-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full border border-slate-300 rounded px-3 py-2" type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button onClick={submit} className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded px-3 py-2 font-medium">Log in</button>
      </div>
    </div>
  );
}
