import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ArrowLeftRight, Menu, X, LogOut, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const navLinkClass = ({ isActive }) =>
  `text-sm font-medium transition hover:text-forest-700 ${
    isActive ? 'text-forest-700' : 'text-forest-500'
  }`

export default function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-forest-100 bg-sand-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest-600 text-white">
            <ArrowLeftRight className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            NurseSwap <span className="text-forest-600">Kenya</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          {user && profile?.verified && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/browse" className={navLinkClass}>
                Browse
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-4 w-4" /> Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <button onClick={handleSignOut} className="btn-secondary !px-4 !py-2">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          ) : (
            <>
              <Link to="/login" className="btn-secondary !px-4 !py-2">
                Log in
              </Link>
              <Link to="/register" className="btn-primary !px-4 !py-2">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-forest-700 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="space-y-1 border-t border-forest-100 bg-sand-50 px-4 py-3 md:hidden">
          <Link to="/" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-forest-700">
            Home
          </Link>
          {user && profile?.verified && (
            <>
              <Link to="/dashboard" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-forest-700">
                Dashboard
              </Link>
              <Link to="/browse" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-forest-700">
                Browse
              </Link>
              <Link to="/profile" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-forest-700">
                Profile
              </Link>
            </>
          )}
          {isAdmin && (
            <Link to="/admin" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-forest-700">
              Admin
            </Link>
          )}
          <div className="flex gap-2 pt-2">
            {user ? (
              <button onClick={handleSignOut} className="btn-secondary w-full !py-2">
                Sign out
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary w-full !py-2">
                  Log in
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary w-full !py-2">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
