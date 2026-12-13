import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await register(form.name, form.email, form.password)
      navigate('/events', { replace: true })
    } catch (err) {
      setError(err.detail)
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto grid min-h-[68vh] max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16">
      <div>
        <h1 className="text-5xl font-bold leading-[1.1] sm:text-6xl">Join the crowd.</h1>
        <p className="mt-5 max-w-md text-lg text-white/90">Create an account in a few seconds, then start booking tickets.</p>
      </div>

      <div className="w-full max-w-md lg:ml-auto">
        <form onSubmit={submit} className="panel space-y-5 p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Create your account</h2>
          <div>
            <label className="field-label" htmlFor="name">Full name</label>
            <input id="name" autoComplete="name" required maxLength={100} className="field" value={form.name} onChange={set('name')} />
          </div>
          <div>
            <label className="field-label" htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required className="field" value={form.email} onChange={set('email')} />
          </div>
          <div>
            <label className="field-label" htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="new-password" required minLength={8} className="field" value={form.password} onChange={set('password')} />
            <p className="mt-1 text-xs text-muted">At least 8 characters.</p>
          </div>
          {error && <p role="alert" className="rounded-md bg-danger-tint px-3 py-2 text-sm font-bold text-danger">{error}</p>}
          <button className="btn btn-primary w-full !py-3 text-base" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-white/90">
          Already have an account? <Link to="/login" className="font-bold text-crimson-light underline-offset-4 hover:underline">Sign in</Link>
        </p>
      </div>
    </section>
  )
}
