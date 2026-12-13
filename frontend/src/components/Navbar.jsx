import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function Logo() {
  return (
    <Link to="/" className="text-lg font-bold uppercase tracking-[0.14em] text-black sm:text-3xl sm:tracking-[0.2em]">
      Stagedoor
    </Link>
  )
}

const linkClass = ({ isActive }) =>
  `border-b-2 px-1 py-1 text-xs font-bold uppercase tracking-wider transition-colors sm:text-sm ${
    isActive ? 'border-crimson-light text-crimson-light' : 'border-transparent text-white hover:text-crimson-light'
  }`

/** White bar with the wordmark, then a black strip with the page links. */
export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const signOut = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30">
      <div className="bg-white text-black">
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-3 sm:px-6 sm:py-4">
          <div className="hidden text-sm sm:block">
            {user && (
              <>
                Signed in as <span className="font-bold">{user.name}</span>
                {isAdmin && <span className="pill ml-2 bg-black text-white">admin</span>}
              </>
            )}
          </div>
          <div className="col-start-2">
            <Logo />
          </div>
          <div className="col-start-3 flex justify-end">
            {user ? (
              <button onClick={signOut} className="btn whitespace-nowrap !px-3 !py-1.5 border border-black text-black hover:bg-black hover:text-white sm:!px-4">
                Sign out
              </button>
            ) : (
              <Link to="/register" className="btn btn-primary whitespace-nowrap !px-3 !py-1.5 sm:!px-4">Create account</Link>
            )}
    
          </div>
        </div>
      </div>

      <nav aria-label="Main" className="bg-black">
        <div className="mx-auto flex max-w-6xl justify-center gap-5 px-4 py-3 sm:gap-8">
          {user ? (
            <>
              <NavLink to="/events" className={linkClass}>Concerts</NavLink>
              <NavLink to="/bookings" className={linkClass}>My bookings</NavLink>
              {isAdmin && <NavLink to="/admin" className={linkClass}>Manage events</NavLink>}
            </>
          ) : (
            <>
              <NavLink to="/" end className={linkClass}>Home</NavLink>
              <NavLink to="/login" className={linkClass}>Sign in</NavLink>
              <NavLink to="/register" className={linkClass}>Register</NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
