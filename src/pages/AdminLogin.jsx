import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { doc, getDoc } from 'firebase/firestore'
import { MdAdminPanelSettings } from 'react-icons/md'
import { useAuth } from '../context/AuthContext'
import { db, auth } from '../firebase/config'
import { signOut } from 'firebase/auth'

export default function AdminLogin() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const user = await login(email, password)
      const snap = await getDoc(doc(db, 'users', user.uid))
      const role = snap.exists() ? snap.data().role : 'citizen'

      if (role !== 'admin') {
        await signOut(auth)
        toast.error('This account is not registered as an authority.')
        return
      }

      toast.success('Authority access granted')
      navigate('/admin')
    } catch {
      toast.error('Incorrect email or password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-6 flex flex-col items-center">
        <MdAdminPanelSettings className="text-pipe-navy" size={32} />
        <h1 className="mt-2 font-display text-2xl font-bold text-pipe-navy">Authority login</h1>
        <p className="mt-1 text-sm text-ink/60">Restricted to municipal water department staff.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-lg border border-pipe-navy/15 bg-white p-6 shadow-sm"
      >
        <label className="flex flex-col gap-1 text-sm font-medium text-ink/80">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-pipe-navy/15 px-3 py-2 text-ink outline-none transition-colors focus:border-pipe-navy focus-visible:ring-2 focus-visible:ring-pipe-navy/30"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-ink/80">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-pipe-navy/15 px-3 py-2 text-ink outline-none transition-colors focus:border-pipe-navy focus-visible:ring-2 focus-visible:ring-pipe-navy/30"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 rounded-md bg-pipe-navy py-2.5 font-medium text-white transition-colors hover:bg-pipe-navy/90 disabled:opacity-60"
        >
          {submitting ? 'Verifying…' : 'Log in as authority'}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-ink/40">
        Need an authority account created? See the README for setup steps.
      </p>
    </div>
  )
}
