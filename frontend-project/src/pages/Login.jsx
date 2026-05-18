import { Lock, UserPlus } from 'lucide-react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: 'admin', password: 'Admin@123' });
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    try {
      if (mode === 'register') {
        await api.post('/auth/register', form);
        setMode('login');
        setMessage('Account created. You can login now.');
        return;
      }

      const response = await api.post('/auth/login', form);
      localStorage.setItem('crpmsToken', response.data.token);
      localStorage.setItem('crpmsUser', JSON.stringify(response.data.user));
      navigate('/cars');
    } catch (error) {
      if (!error.response) {
        setMessage('Backend API is not running or cannot connect to MySQL. Start the backend, then try again.');
        return;
      }
      setMessage(error.response?.data?.message || 'Login failed');
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <form onSubmit={submit} className="w-full max-w-md rounded-md border border-line bg-panel p-6 text-center shadow-2xl shadow-purple-900/20">
        <div className="mb-6 flex flex-col items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-md bg-brand text-white shadow-md shadow-brand/30">
            <Lock size={22} />
          </div>
          <div className="w-full rounded-md bg-panelSoft px-4 py-3 shadow-md shadow-purple-900/10">
            <h1 className="text-3xl font-black uppercase tracking-wide text-purple-950">SmartPark CRPMS</h1>
            <p className="text-sm font-black text-purple-800">Secure garage account</p>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-md border border-line bg-panelSoft p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded px-3 py-2 text-sm font-black ${mode === 'login' ? 'bg-brand text-white' : 'text-ink'}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded px-3 py-2 text-sm font-black ${mode === 'register' ? 'bg-brand text-white' : 'text-ink'}`}
          >
            Register
          </button>
        </div>

        <label className="mb-3 grid gap-1 text-sm font-black uppercase tracking-wide text-ink">
          Username
          <input
            className="rounded-md border border-line px-3 py-2"
            value={form.username}
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            required
          />
        </label>
        <label className="mb-4 grid gap-1 text-sm font-black uppercase tracking-wide text-ink">
          Password
          <input
            className="rounded-md border border-line px-3 py-2"
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
        </label>
        <button className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-2 font-black uppercase tracking-wide text-white shadow-md shadow-brand/30">
          {mode === 'register' ? <UserPlus size={18} /> : <Lock size={18} />}
          {mode === 'register' ? 'Create account' : 'Login'}
        </button>
        {message && <p className="mt-4 rounded-md bg-panelSoft px-3 py-2 text-sm font-bold text-ink">{message}</p>}
      </form>
    </main>
  );
}
