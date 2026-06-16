import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { MdLock } from 'react-icons/md'
import { useAuth } from '../context/AuthContext'

// In production, this should be an environment variable
const ADMIN_SECRET_CODE = 'LEAKWATCH_ADMIN_2024'

export default function AdminSignup() {
  const { signupAdmin } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', code: '' })
  const [submitting, setSubmitting] = useState(false)

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    
    if (form.code !== ADMIN_SECRET_CODE) {
      toast.error('Invalid admin secret code')
      return
    }
    
    if (form.password !== form.confirm) {
      toast.error('Passwords do not match')
      return
    }
    
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    
    setSubmitting(true)
    try {
      await signupAdmin(form.name, form.email, form.password)
      toast.success('Admin account created — welcome to LeakWatch!')
      navigate('/admin')
    } catch (err) {
      console.error('Admin signup error:', err)
      toast.error(friendlyError(err.code || err.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-6 flex flex-col items-center">
        <MdLock className="text-aqua" size={32} />
        <h1 className="mt-2 font-display text-2xl font-bold text-pipe-navy">Create Admin Account</h1>
        <p className="mt-1 text-sm text-ink/60">Register as an authority to manage leak reports.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-lg border border-pipe-navy/10 bg-white p-6 shadow-sm">
        <Field label="Full name" type="text" value={form.name} onChange={update('name')} required />
        <Field label="Email" type="email" value={form.email} onChange={update('email')} required />
        <Field label="Admin Secret Code" type="password" value={form.code} onChange={update('code')} required placeholder="Enter admin secret code" />
        <Field label="Password" type="password" value={form.password} onChange={update('password')} required />
        <Field label="Confirm password" type="password" value={form.confirm} onChange={update('confirm')} required />

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 rounded-md bg-aqua py-2.5 font-medium text-white transition-colors hover:bg-aqua-light disabled:opacity-60"
        >
          {submitting ? 'Creating admin account…' : 'Create Admin Account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink/60">
        Not an admin?{' '}
        <Link to="/signup" className="font-medium text-aqua hover:underline">
          Sign up as citizen
        </Link>
      </p>

      <p className="mt-3 text-center text-xs text-ink/40">
        Already have an account?{' '}
        <Link to="/admin-login" className="font-medium text-aqua hover:underline">
          Log in
        </Link>
      </p>
    </div>
  )
}

function Field({ label, ...props }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-ink/80">
      {label}
      <input
        {...props}
        className="rounded-md border border-pipe-navy/15 px-3 py-2 text-ink outline-none transition-colors focus:border-aqua focus-visible:ring-2 focus-visible:ring-aqua/40"
      />
    </label>
  )
}

function friendlyError(code) {
  const map = {
    'auth/email-already-in-use': 'An account already exists with this email.',
    'auth/invalid-email': 'That email address looks invalid.',
    'auth/weak-password': 'Choose a stronger password (6+ characters).',
    'permission-denied': 'Database not properly configured. Please contact support.',
  }
  return map[code] || 'Something went wrong. Please try again.'
}
