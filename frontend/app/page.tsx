'use client';

import { useEffect, useMemo, useState } from 'react';

interface Lead {
  id: number;
  name: string;
  email: string;
  company: string;
  title: string;
  source: string;
  stage: string;
  status: string;
  score: number;
  notes: string;
  last_contacted_at: string | null;
  created_at: string;
  updated_at: string;
}

const stageLabels: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  negotiating: 'Negotiating',
  won: 'Won',
  lost: 'Lost',
};

const sourceLabels: Record<string, string> = {
  inbound: 'Inbound',
  outbound: 'Outbound',
  referral: 'Referral',
  partner: 'Partner',
  other: 'Other',
};

export default function Home() {
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
  const [leads, setLeads] = useState<Lead[]>([]);
  const [token, setToken] = useState<string>('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [newLead, setNewLead] = useState({
    name: '',
    email: '',
    company: '',
    title: '',
    source: 'inbound',
    stage: 'new',
    status: '',
    score: 0,
    notes: '',
  });

  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setLeads([]);
      return;
    }
    setIsLoading(true);
    fetch(`${apiBase}/api/leads/`, {
      headers: {
        Authorization: `Token ${token}`,
      },
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to load leads');
        }
        return res.json();
      })
      .then(data => setLeads(data))
      .catch(() => setLeads([]))
      .finally(() => setIsLoading(false));
  }, [apiBase, token]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError('');

    try {
      const res = await fetch(`${apiBase}/api/auth/token/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        throw new Error('Invalid credentials');
      }

      const data = await res.json();
      if (!data?.token) {
        throw new Error('Token missing');
      }

      localStorage.setItem('authToken', data.token);
      setToken(data.token);
      setUsername('');
      setPassword('');
    } catch {
      setAuthError('Login failed. Check your username/password.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setToken('');
    setLeads([]);
  };

  const handleCreateLead = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) {
      setFormError('Please log in first.');
      return;
    }

    setFormError('');
    setFormSuccess('');

    try {
      const res = await fetch(`${apiBase}/api/leads/`, {
        method: 'POST',
        headers: {
          Authorization: `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newLead),
      });

      if (!res.ok) {
        throw new Error('Failed to create lead');
      }

      const created = await res.json();
      setLeads(current => [created, ...current]);
      setNewLead({
        name: '',
        email: '',
        company: '',
        title: '',
        source: 'inbound',
        stage: 'new',
        status: '',
        score: 0,
        notes: '',
      });
      setFormSuccess('Lead added.');
    } catch {
      setFormError('Could not create lead. Check required fields.');
    }
  };

  const metrics = useMemo(() => {
    const total = leads.length;
    const byStage = leads.reduce<Record<string, number>>((acc, lead) => {
      acc[lead.stage] = (acc[lead.stage] || 0) + 1;
      return acc;
    }, {});
    const hot = leads.filter(lead => lead.score >= 80).length;
    const inbound = leads.filter(lead => lead.source === 'inbound').length;
    return { total, byStage, hot, inbound };
  }, [leads]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50 text-slate-900">
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-6 py-16">
        <header className="flex flex-col gap-6">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
            Client Acquisition OS
          </p>
          <div className="flex flex-col gap-3">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              LeadFlow — turn outreach into revenue.
            </h1>
            <p className="max-w-2xl text-lg text-slate-600">
              Track sources, qualify inbound and outbound leads, and keep a live
              pipeline of opportunities across every acquisition channel.
            </p>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Pipeline Overview</h2>
              {token ? (
                <button
                  className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              ) : null}
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Total leads</p>
                <p className="mt-2 text-3xl font-semibold">{metrics.total}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Inbound</p>
                <p className="mt-2 text-3xl font-semibold">{metrics.inbound}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Hot leads</p>
                <p className="mt-2 text-3xl font-semibold">{metrics.hot}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Qualified</p>
                <p className="mt-2 text-3xl font-semibold">
                  {metrics.byStage.qualified || 0}
                </p>
              </div>
            </div>
            <div className="mt-6 grid gap-3 md:grid-cols-6">
              {Object.entries(stageLabels).map(([key, label]) => (
                <div
                  key={key}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center"
                >
                  <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
                  <p className="mt-1 text-lg font-semibold">{metrics.byStage[key] || 0}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Secure Login</h2>
            <p className="mt-2 text-sm text-slate-600">
              Access your acquisition pipeline with a team account.
            </p>
            {!token ? (
              <form onSubmit={handleLogin} className="mt-6 flex flex-col gap-3">
                <input
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                />
                <input
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type="password"
                  autoComplete="current-password"
                />
                {authError ? <p className="text-sm text-red-500">{authError}</p> : null}
                <button className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white">
                  Log in
                </button>
              </form>
            ) : (
              <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                You are logged in and ready to capture new leads.
              </div>
            )}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr,1.5fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Add a new lead</h2>
            <p className="mt-2 text-sm text-slate-600">
              Capture acquisition signals from inbound or outbound activity.
            </p>
            <form onSubmit={handleCreateLead} className="mt-6 flex flex-col gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Full name"
                  value={newLead.name}
                  onChange={(event) => setNewLead({ ...newLead, name: event.target.value })}
                />
                <input
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Email"
                  value={newLead.email}
                  onChange={(event) => setNewLead({ ...newLead, email: event.target.value })}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Company"
                  value={newLead.company}
                  onChange={(event) => setNewLead({ ...newLead, company: event.target.value })}
                />
                <input
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Title"
                  value={newLead.title}
                  onChange={(event) => setNewLead({ ...newLead, title: event.target.value })}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                  value={newLead.source}
                  onChange={(event) => setNewLead({ ...newLead, source: event.target.value })}
                >
                  {Object.entries(sourceLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                <select
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                  value={newLead.stage}
                  onChange={(event) => setNewLead({ ...newLead, stage: event.target.value })}
                >
                  {Object.entries(stageLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Score (0-100)"
                  type="number"
                  min="0"
                  max="100"
                  value={newLead.score}
                  onChange={(event) =>
                    setNewLead({ ...newLead, score: Number(event.target.value) })
                  }
                />
              </div>
              <input
                className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                placeholder="Status"
                value={newLead.status}
                onChange={(event) => setNewLead({ ...newLead, status: event.target.value })}
              />
              <textarea
                className="min-h-[90px] rounded-md border border-slate-200 px-3 py-2 text-sm"
                placeholder="Notes"
                value={newLead.notes}
                onChange={(event) => setNewLead({ ...newLead, notes: event.target.value })}
              />
              {formError ? <p className="text-sm text-red-500">{formError}</p> : null}
              {formSuccess ? <p className="text-sm text-emerald-600">{formSuccess}</p> : null}
              <button className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-white">
                Add lead
              </button>
            </form>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Live lead inbox</h2>
              <span className="text-xs uppercase tracking-wide text-slate-500">
                {isLoading ? 'Refreshing' : `${leads.length} leads`}
              </span>
            </div>
            <div className="mt-5 space-y-4">
              {!token ? (
                <p className="text-sm text-slate-500">
                  Log in to view and manage your acquisition pipeline.
                </p>
              ) : isLoading ? (
                <p className="text-sm text-slate-500">Loading leads…</p>
              ) : leads.length === 0 ? (
                <p className="text-sm text-slate-500">No leads yet. Add your first.</p>
              ) : (
                leads.map(lead => (
                  <div
                    key={lead.id}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-base font-semibold">{lead.name}</p>
                        <p className="text-sm text-slate-500">
                          {lead.title ? `${lead.title} · ` : ''}
                          {lead.company}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
                        {stageLabels[lead.stage] || lead.stage}
                      </span>
                    </div>
                    <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                      <p>Email: {lead.email}</p>
                      <p>Source: {sourceLabels[lead.source] || lead.source}</p>
                      <p>Status: {lead.status || '—'}</p>
                      <p>Score: {lead.score}</p>
                    </div>
                    {lead.notes ? (
                      <p className="mt-3 text-sm text-slate-500">{lead.notes}</p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
