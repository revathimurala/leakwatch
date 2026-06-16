import { useState } from 'react'
import toast from 'react-hot-toast'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { MdPhone, MdEmail, MdWarning } from 'react-icons/md'
import { db } from '../firebase/config'

const CONTACTS = [
  {
    icon: MdWarning,
    title: 'Emergency Leak Helpline',
    detail: '1916',
    href: 'tel:1916',
    note: 'For major bursts or flooding — available 24/7.',
  },
  {
    icon: MdPhone,
    title: 'Municipal Water Department',
    detail: '+91 88888 00000',
    href: 'tel:+918888800000',
    note: 'General leak reports and complaints.',
  },
  {
    icon: MdEmail,
    title: 'Water Board Email',
    detail: 'waterboard@city.gov.in',
    href: 'mailto:waterboard@city.gov.in',
    note: 'For non-urgent queries and follow-ups.',
  },
]

export default function ContactAuthorities() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [submitting, setSubmitting] = useState(false)

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in every field.')
      return
    }
    setSubmitting(true)
    try {
      await addDoc(collection(db, 'messages'), {
        ...form,
        createdAt: serverTimestamp(),
      })
      toast.success('Message sent to the water department')
      setForm({ name: '', email: '', message: '' })
    } catch {
      toast.error('Could not send your message. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-2xl font-bold text-pipe-navy">Contact authorities</h1>
      <p className="mt-1 text-sm text-ink/60">
        Reach the water department directly, or send a written message below.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {CONTACTS.map((c) => (
          <a
            key={c.title}
            href={c.href}
            className="flex flex-col gap-2 rounded-lg border border-pipe-navy/10 bg-white p-4 transition-shadow hover:shadow-md"
          >
            <c.icon className="text-aqua" size={22} />
            <p className="font-display font-semibold text-pipe-navy">{c.title}</p>
            <p className="font-mono text-sm text-ink/80">{c.detail}</p>
            <p className="text-xs text-ink/50">{c.note}</p>
          </a>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4 rounded-lg border border-pipe-navy/10 bg-white p-6 shadow-sm">
        <h2 className="font-display font-semibold text-pipe-navy">Send a message</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Your name"
            value={form.name}
            onChange={update('name')}
            className="rounded-md border border-pipe-navy/15 px-3 py-2 outline-none focus:border-aqua focus-visible:ring-2 focus-visible:ring-aqua/40"
          />
          <input
            type="email"
            placeholder="Your email"
            value={form.email}
            onChange={update('email')}
            className="rounded-md border border-pipe-navy/15 px-3 py-2 outline-none focus:border-aqua focus-visible:ring-2 focus-visible:ring-aqua/40"
          />
        </div>
        <textarea
          rows={4}
          placeholder="Describe the issue or query…"
          value={form.message}
          onChange={update('message')}
          className="rounded-md border border-pipe-navy/15 px-3 py-2 outline-none focus:border-aqua focus-visible:ring-2 focus-visible:ring-aqua/40"
        />
        <button
          type="submit"
          disabled={submitting}
          className="self-start rounded-md bg-aqua px-5 py-2.5 font-medium text-white transition-colors hover:bg-aqua-light disabled:opacity-60"
        >
          {submitting ? 'Sending…' : 'Send message'}
        </button>
      </form>
    </div>
  )
}
