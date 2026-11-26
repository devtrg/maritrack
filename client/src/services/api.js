const call = async (path, options = {}) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const json = await res.json();
  if (res.status === 401 && path !== '/auth/login') { localStorage.removeItem('token'); location.reload(); }
  if (!json.success) throw new Error(json.message);
  return json;
};

export const api = {
  login: (email, password) => call('/auth/login', { method: 'POST', body: { email, password } }),
  accounts: () => call('/accounts'),
  addAccount: (body) => call('/accounts', { method: 'POST', body }),
  deleteAccount: (id) => call(`/accounts/${id}`, { method: 'DELETE' }),
  syncAccount: (id) => call(`/accounts/${id}/sync`, { method: 'POST' }),
  syncAll: () => call('/accounts/sync', { method: 'POST' }),
  overview: (params) => call(`/analytics/overview?${new URLSearchParams(params)}`),
};
