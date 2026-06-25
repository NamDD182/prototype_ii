import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      localStorage.setItem('pii_admin_token', data.token);
      navigate('/pii-hq-7x3k/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-5">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-[360px] flex-col gap-5"
      >
        <div className="mb-4 text-center text-[13px] tracking-[.26em] text-muted">
          prototype ii
        </div>

        <input
          type="text"
          placeholder="USERNAME"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          className="border border-[rgba(28,26,22,.35)] px-4 py-[14px] text-[13px] tracking-[.08em] outline-none focus:border-ink"
          autoComplete="username"
        />
        <input
          type="password"
          placeholder="PASSWORD"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="border border-[rgba(28,26,22,.35)] px-4 py-[14px] text-[13px] tracking-[.08em] outline-none focus:border-ink"
          autoComplete="current-password"
        />

        {error && (
          <div className="text-[12px] tracking-[.08em] text-red-500">{error}</div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="border border-ink-soft bg-ink-soft py-[16px] text-[13px] tracking-[.22em] text-paper hover:bg-black disabled:opacity-50"
        >
          {loading ? 'SIGNING IN...' : 'SIGN IN'}
        </button>
      </form>
    </main>
  );
}
