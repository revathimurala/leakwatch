import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { MdWaterDrop, MdMenu, MdClose } from 'react-icons/md'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-white/10 text-white' : 'text-mist/70 hover:text-white'
  }`

export default function Navbar() {
  const { currentUser, userRole, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    await logout()
    toast.success('Logged out')
    navigate('/')
    setOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 bg-pipe-navy shadow-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <MdWaterDrop className="text-aqua-light" size={22} />
          LeakWatch
        </Link>

        <button
          className="text-white sm:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <MdClose size={24} /> : <MdMenu size={24} />}
        </button>

        <div className="hidden items-center gap-1 sm:flex">
          <NavLink to="/" className={linkClass} end>
            Home
          </NavLink>
          <NavLink to="/contact" className={linkClass}>
            Contact Authorities
          </NavLink>

          {userRole === 'citizen' && (
            <>
              <NavLink to="/report" className={linkClass}>
                Report Leakage
              </NavLink>
              <NavLink to="/my-reports" className={linkClass}>
                Track My Reports
              </NavLink>
            </>
          )}

          {userRole === 'admin' && (
            <NavLink to="/admin" className={linkClass}>
              Admin Dashboard
            </NavLink>
          )}

          {currentUser ? (
            <button
              onClick={handleLogout}
              className="ml-2 rounded-md bg-aqua px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-aqua-light"
            >
              Log out
            </button>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <Link
                to="/signup"
                className="ml-1 rounded-md bg-aqua px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-aqua-light"
              >
                Sign up
              </Link>
              <Link
                to="/admin-signup"
                className="ml-1 rounded-md border border-aqua px-3 py-2 text-sm font-medium text-aqua transition-colors hover:bg-aqua/10"
                title="Register as authority"
              >
                Authority
              </Link>
            </>
          )}
        </div>
      </nav>

      {open && (
        <div className="flex flex-col gap-1 border-t border-white/10 px-4 py-3 sm:hidden">
          <NavLink to="/" className={linkClass} end onClick={() => setOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/contact" className={linkClass} onClick={() => setOpen(false)}>
            Contact Authorities
          </NavLink>
          {userRole === 'citizen' && (
            <>
              <NavLink to="/report" className={linkClass} onClick={() => setOpen(false)}>
                Report Leakage
              </NavLink>
              <NavLink to="/my-reports" className={linkClass} onClick={() => setOpen(false)}>
                Track My Reports
              </NavLink>
            </>
          )}
          {userRole === 'admin' && (
            <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>
              Admin Dashboard
            </NavLink>
          )}
          {currentUser ? (
            <button onClick={handleLogout} className="rounded-md bg-aqua px-3 py-2 text-left text-sm font-medium text-white">
              Log out
            </button>
          ) : (
            <>
              <NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>
                Log in
              </NavLink>
              <NavLink to="/signup" className={linkClass} onClick={() => setOpen(false)}>
                Sign up
              </NavLink>
              <NavLink to="/admin-signup" className={linkClass} onClick={() => setOpen(false)}>
                Authority Signup
              </NavLink>
            </>
          )}
        </div>
      )}
    </header>
  )
}
