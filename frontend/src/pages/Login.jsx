import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email, password)
      navigate(location.state?.from || '/events', { replace: true })
    } catch (err) {
      setError(err.detail)
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto grid min-h-[68vh] max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16">
      <div>
        <h1 className="text-5xl font-bold leading-[1.1] sm:text-6xl">Welcome back. The crowd is waiting.</h1>
        <p className="mt-5 max-w-md text-lg text-white/90">Sign in to book tickets and see every show you’ve got coming up.</p>
      </div>

      <div className="w-full max-w-md lg:ml-auto">
        <form onSubmit={submit} className="panel space-y-5 p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Sign in</h2>
          <div>
            <label className="field-label" htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" required className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p role="alert" className="rounded-md bg-danger-tint px-3 py-2 text-sm font-bold text-danger">{error}</p>}
          <button className="btn btn-primary w-full !py-3 text-base" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-white/90">
          New to Stagedoor? <Link to="/register" className="font-bold text-crimson-light underline-offset-4 hover:underline">Create an account</Link>
        </p>
      </div>
    </section>
  )
}
