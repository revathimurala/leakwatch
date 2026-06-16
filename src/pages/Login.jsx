import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { MdWaterDrop } from 'react-icons/md'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await login(email, password)
      toast.success('Welcome back')
      navigate('/')
    } catch {
      toast.error('Incorrect email or password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-6 flex flex-col items-center">
        <MdWaterDrop className="text-aqua" size={32} />
        <h1 className="mt-2 font-display text-2xl font-bold text-pipe-navy">Welcome back</h1>
        <p className="mt-1 text-sm text-ink/60">Log in to report and track leaks.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-lg border border-pipe-navy/10 bg-white p-6 shadow-sm">
        <label className="flex flex-col gap-1 text-sm font-medium text-ink/80">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-pipe-navy/15 px-3 py-2 text-ink outline-none transition-colors focus:border-aqua focus-visible:ring-2 focus-visible:ring-aqua/40"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-ink/80">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-pipe-navy/15 px-3 py-2 text-ink outline-none transition-colors focus:border-aqua focus-visible:ring-2 focus-visible:ring-aqua/40"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 rounded-md bg-aqua py-2.5 font-medium text-white transition-colors hover:bg-aqua-light disabled:opacity-60"
        >
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink/60">
        New to LeakWatch?{' '}
        <Link to="/signup" className="font-medium text-aqua hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
