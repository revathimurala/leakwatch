import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import {
  MdMyLocation,
  MdAddAPhoto,
  MdDeleteOutline,
  MdCheckCircle,
  MdSync,
  MdImage,
} from 'react-icons/md'
import { db, storage } from '../firebase/config'
import { useAuth } from '../context/AuthContext'
import { reverseGeocode } from '../utils/geocoding'
import { compressImage } from '../utils/imageCompressor'

const SEVERITIES = ['Low', 'Medium', 'High']

export default function ReportLeakage() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [location, setLocation] = useState('')
  const [coordinates, setCoordinates] = useState(null)
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState('Medium')
  const [photoData, setPhotoData] = useState(null)
  const [locating, setLocating] = useState(false)
  const [compressing, setCompressing] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState('')

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.')
      return
    }

    setCompressing(true)
    const toastId = toast.loading('Optimizing image…')
    try {
      const compressed = await compressImage(file, {
        maxWidth: 1000,
        maxHeight: 1000,
        quality: 0.75,
      })
      setPhotoData(compressed)
      toast.success(`Photo ready (${compressed.compressedSizeFormatted})`, { id: toastId })
    } catch (err) {
      console.error('Image processing error:', err)
      toast.error('Could not process this image. Please try another one.', { id: toastId })
    } finally {
      setCompressing(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  function handleRemovePhoto(e) {
    e?.stopPropagation?.()
    setPhotoData(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function useCurrentLocation() {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported on this device')
      return
    }

    setLocating(true)
    const toastId = toast.loading('Detecting exact address…')

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        try {
          const result = await reverseGeocode(latitude, longitude)
          setLocation(result.address)
          setCoordinates(result.coordinates)

          if (result.isFallbackCoords) {
            toast.success('Coordinates detected. You can refine the street address.', {
              id: toastId,
            })
          } else {
            toast.success('Exact physical address detected!', { id: toastId })
          }
        } catch (err) {
          console.error('Geocoding error:', err)
          setLocation(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`)
          setCoordinates({ latitude, longitude })
          toast.success('Coordinates retrieved. Type in the landmark or street.', {
            id: toastId,
          })
        } finally {
          setLocating(false)
        }
      },
      (err) => {
        console.warn('Geolocation error:', err)
        toast.error('Could not get GPS location. Please enter your address manually.', {
          id: toastId,
        })
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!location.trim() || !description.trim()) {
      toast.error('Please fill in the location and description.')
      return
    }

    setSubmitting(true)
    setSubmitStatus('Submitting report…')

    try {
      let finalPhotoURL = null

      if (photoData) {
        setSubmitStatus('Attaching photo…')
        try {
          // Attempt Firebase Storage with a strict 2.5s timeout to prevent hanging if bucket is unprovisioned
          const uploadToStorage = async () => {
            const path = `reports/${currentUser.uid}/${Date.now()}_${photoData.file.name}`
            const storageRef = ref(storage, path)
            await uploadBytes(storageRef, photoData.blob, {
              contentType: 'image/jpeg',
            })
            return await getDownloadURL(storageRef)
          }

          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Storage timeout')), 2500)
          )

          finalPhotoURL = await Promise.race([uploadToStorage(), timeoutPromise])
        } catch (storageErr) {
          console.warn(
            'Firebase Storage upload unavailable or timed out, saving compressed photo directly to report:',
            storageErr
          )
          // Instant resilient fallback: save compressed base64 dataUrl directly into Firestore
          finalPhotoURL = photoData.dataUrl
        }
      }

      setSubmitStatus('Saving report…')
      const reportData = {
        location: location.trim(),
        description: description.trim(),
        severity,
        photoURL: finalPhotoURL,
        status: 'Pending',
        userId: currentUser.uid,
        userName: currentUser.displayName || currentUser.email,
        userEmail: currentUser.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }

      if (coordinates) {
        reportData.coordinates = coordinates
      }

      await addDoc(collection(db, 'reports'), reportData)

      toast.success('Leak reported — authorities have been notified')
      navigate('/my-reports')
    } catch (err) {
      console.error('Submission error:', err)
      toast.error(err.message || 'Could not submit your report. Please try again.')
    } finally {
      setSubmitting(false)
      setSubmitStatus('')
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="font-display text-2xl font-bold text-pipe-navy">Report a leak</h1>
      <p className="mt-1 text-sm text-ink/60">
        A clear photo and exact street address help authorities act faster.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 flex flex-col gap-5 rounded-lg border border-pipe-navy/10 bg-white p-6 shadow-sm"
      >
        {/* Location Input with Reverse Geocoding */}
        <div>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-ink/80">Exact Location / Address</label>
            <span className="text-xs text-ink/50">Street, landmark, or area</span>
          </div>
          <div className="mt-1 flex gap-2">
            <input
              type="text"
              required
              placeholder="e.g. 100 Feet Rd, Opposite Metro Pillar 84, Indiranagar"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="flex-1 rounded-md border border-pipe-navy/15 px-3 py-2 text-ink outline-none transition-all focus:border-aqua focus-visible:ring-2 focus-visible:ring-aqua/40"
            />
            <button
              type="button"
              onClick={useCurrentLocation}
              disabled={locating}
              title="Detect my exact physical address using GPS"
              className="flex items-center gap-1.5 rounded-md border border-aqua/40 bg-aqua/5 px-3 py-2 text-sm font-medium text-aqua transition-colors hover:bg-aqua/15 disabled:opacity-60"
            >
              <MdMyLocation className={locating ? 'animate-spin' : ''} size={18} />
              <span className="hidden sm:inline">
                {locating ? 'Detecting…' : 'Exact Address'}
              </span>
            </button>
          </div>
          <p className="mt-1 text-xs text-ink/50">
            Click &quot;Exact Address&quot; to auto-fill your physical street address using GPS.
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="text-sm font-medium text-ink/80">Description</label>
          <textarea
            required
            rows={3}
            placeholder="What does the leak look like? How long has it been running?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-md border border-pipe-navy/15 px-3 py-2 text-ink outline-none transition-all focus:border-aqua focus-visible:ring-2 focus-visible:ring-aqua/40"
          />
        </div>

        {/* Severity */}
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
                    ? 'border-aqua bg-aqua text-white shadow-sm'
                    : 'border-pipe-navy/15 text-ink/70 hover:border-aqua/50'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Photo Upload with Compression & Previews */}
        <div>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-ink/80">Photo (optional)</label>
            {photoData && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-repair-green">
                <MdCheckCircle /> Optimized: {photoData.compressedSizeFormatted}
              </span>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />

          {photoData ? (
            <div className="mt-2 flex flex-col gap-3 rounded-lg border border-pipe-navy/15 bg-mist/30 p-3 sm:flex-row sm:items-center">
              <img
                src={photoData.dataUrl}
                alt="Leak preview"
                className="h-28 w-28 rounded-md object-cover shadow-sm border border-pipe-navy/10"
              />
              <div className="flex-1 text-xs text-ink/70 space-y-1">
                <p className="font-semibold text-pipe-navy text-sm truncate max-w-xs">
                  {photoData.file.name}
                </p>
                <p>
                  Original: <span className="font-mono">{photoData.originalSizeFormatted}</span>
                </p>
                <p>
                  Compressed: <span className="font-mono font-medium text-aqua">{photoData.compressedSizeFormatted}</span> (ready for fast upload)
                </p>
                <div className="mt-2 flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1 rounded border border-aqua/40 px-2.5 py-1 text-xs font-medium text-aqua hover:bg-aqua/10"
                  >
                    <MdSync /> Change photo
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="flex items-center gap-1 rounded border border-red-300 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <MdDeleteOutline /> Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-pipe-navy/20 p-6 text-ink/60 transition-all hover:border-aqua hover:bg-aqua/5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-mist text-aqua">
                {compressing ? <MdSync className="animate-spin text-2xl" /> : <MdAddAPhoto size={24} />}
              </div>
              <div className="text-center">
                <span className="font-medium text-aqua hover:underline">
                  {compressing ? 'Optimizing photo…' : 'Tap or click to upload a photo'}
                </span>
                <p className="mt-0.5 text-xs text-ink/40">
                  Camera snaps or gallery images of any size • Auto-compressed
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting || compressing}
          className="mt-2 flex items-center justify-center gap-2 rounded-md bg-aqua py-3 font-medium text-white shadow transition-all hover:bg-aqua-light disabled:opacity-60"
        >
          {submitting ? (
            <>
              <MdSync className="animate-spin" size={18} />
              <span>{submitStatus || 'Submitting…'}</span>
            </>
          ) : (
            'Submit report'
          )}
        </button>
      </form>
    </div>
  )
}
