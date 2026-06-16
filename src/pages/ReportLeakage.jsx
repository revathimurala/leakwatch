import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { MdMyLocation, MdAddAPhoto } from 'react-icons/md'
import { db, storage } from '../firebase/config'
import { useAuth } from '../context/AuthContext'

const SEVERITIES = ['Low', 'Medium', 'High']

export default function ReportLeakage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()

  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState('Medium')
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState(null)
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Photo must be under 5MB')
      return
    }
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported on this device')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setLocation(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`)
        setLocating(false)
      },
      () => {
        toast.error('Could not get your location. Type it in manually.')
        setLocating(false)
      }
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!location.trim() || !description.trim()) {
      toast.error('Please fill in the location and description.')
      return
    }

    setSubmitting(true)
    try {
      let photoURL = null
      if (photo) {
        const path = `reports/${currentUser.uid}/${Date.now()}_${photo.name}`
        const storageRef = ref(storage, path)
        await uploadBytes(storageRef, photo)
        photoURL = await getDownloadURL(storageRef)
      }

      await addDoc(collection(db, 'reports'), {
        location: location.trim(),
        description: description.trim(),
        severity,
        photoURL,
        status: 'Pending',
        userId: currentUser.uid,
        userName: currentUser.displayName || currentUser.email,
        userEmail: currentUser.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      toast.success('Leak reported — authorities have been notified')
      navigate('/my-reports')
    } catch (err) {
      console.error(err)
      toast.error('Could not submit your report. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="font-display text-2xl font-bold text-pipe-navy">Report a leak</h1>
      <p className="mt-1 text-sm text-ink/60">
        A clear photo and exact location help authorities act faster.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5 rounded-lg border border-pipe-navy/10 bg-white p-6 shadow-sm">
        <div>
          <label className="text-sm font-medium text-ink/80">Location</label>
          <div className="mt-1 flex gap-2">
            <input
              type="text"
              required
              placeholder="e.g. Near Bus Stand, MG Road"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="flex-1 rounded-md border border-pipe-navy/15 px-3 py-2 text-ink outline-none focus:border-aqua focus-visible:ring-2 focus-visible:ring-aqua/40"
            />
            <button
              type="button"
              onClick={useCurrentLocation}
              disabled={locating}
              title="Use my current location"
              className="flex items-center gap-1 rounded-md border border-aqua/40 px-3 text-aqua hover:bg-aqua/10 disabled:opacity-60"
            >
              <MdMyLocation />
            </button>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-ink/80">Description</label>
          <textarea
            required
            rows={4}
            placeholder="What does the leak look like? How long has it been running?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-md border border-pipe-navy/15 px-3 py-2 text-ink outline-none focus:border-aqua focus-visible:ring-2 focus-visible:ring-aqua/40"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-ink/80">Severity</label>
          <div className="mt-2 flex gap-2">
            {SEVERITIES.map((level) => (
              <button
                type="button"
                key={level}
                onClick={() => setSeverity(level)}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                  severity === level
                    ? 'border-aqua bg-aqua text-white'
                    : 'border-pipe-navy/15 text-ink/70 hover:border-aqua/50'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-ink/80">Photo (optional, max 5MB)</label>
          <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-dashed border-pipe-navy/20 px-4 py-6 text-sm text-ink/60 hover:border-aqua/50">
            {preview ? (
              <img src={preview} alt="Preview" className="h-32 rounded-md object-cover" />
            ) : (
              <span className="flex items-center gap-2">
                <MdAddAPhoto /> Tap to add a photo
              </span>
            )}
            <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-aqua py-2.5 font-medium text-white transition-colors hover:bg-aqua-light disabled:opacity-60"
        >
          {submitting ? 'Submitting…' : 'Submit report'}
        </button>
      </form>
    </div>
  )
}
