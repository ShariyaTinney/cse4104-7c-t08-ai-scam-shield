import { useState } from 'react'
import type { FormEvent } from 'react'
import { api } from './api'
import type { User } from './api'

const box = 'mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-4'
const field = 'mt-2 min-h-11 w-full rounded-lg border border-slate-300 px-3 font-normal disabled:bg-slate-100'
const primary = 'min-h-11 w-full rounded-lg bg-shield px-5 text-sm font-bold text-white disabled:opacity-60'

export function Auth({ mode, setMode, onLogin }: { mode: 'create' | 'sign'; setMode: (m: 'create' | 'sign') => void; onLogin: (token: string) => void }) {
  const creating = mode === 'create'
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const { name = '', email, password } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (creating && !name.trim()) return setMessage('Enter your full name.')
    setLoading(true); setMessage('')
    try {
      if (creating) await api('/api/auth/register', 'POST', { name: name.trim(), email, password })
      const data = await api('/api/auth/login', 'POST', { email, password })
      onLogin(data.token)
    } catch (err) { setMessage((err as Error).message) } finally { setLoading(false) }
  }
  return <form onSubmit={submit} className={box}>
    <h1 className="font-display text-2xl font-extrabold">{creating ? 'Create account' : 'Sign in'}</h1>
    {creating && <label className="block text-sm font-bold">Full name<input name="name" required className={field} /></label>}
    <label className="block text-sm font-bold">Email<input name="email" type="email" required className={field} /></label>
    <label className="block text-sm font-bold">Password<input name="password" type="password" required minLength={creating ? 8 : 1} className={field} /></label>
    {message && <p role="alert" className="text-sm text-red-800">{message}</p>}
    <button className={primary} disabled={loading}>{loading ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}</button>
    <button type="button" className="text-sm font-bold text-shield underline" onClick={() => { setMode(creating ? 'sign' : 'create'); setMessage('') }}>{creating ? 'Already have an account? Sign in' : 'New here? Create account'}</button>
  </form>
}

export function Profile({ user, token, onSaved, onLogout }: { user: User; token: string; onSaved: (u: User) => void; onLogout: () => void }) {
  const [name, setName] = useState(user.name)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  async function save(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setMessage('Name cannot be empty.')
    setSaving(true)
    try {
      await api('/api/profile', 'PUT', { name: name.trim() }, token)
      onSaved({ ...user, name: name.trim() }); setMessage('Profile updated.')
    } catch (err) { setMessage((err as Error).message) } finally { setSaving(false) }
  }
  return <form onSubmit={save} className={box}>
    <h1 className="font-display text-2xl font-extrabold">My Profile</h1>
    <label className="block text-sm font-bold">Full name<input value={name} onChange={e => setName(e.target.value)} className={field} /></label>
    <label className="block text-sm font-bold">Email<input value={user.email} disabled className={field} /></label>
    <p className="text-sm">Role: {user.role}</p>
    {message && <p role="status" className="text-sm">{message}</p>}
    <button className={primary} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
    <button type="button" className="min-h-11 w-full rounded-lg border border-red-300 text-sm font-bold text-red-700" onClick={() => window.confirm('Log out?') && onLogout()}>Log out</button>
  </form>
}
