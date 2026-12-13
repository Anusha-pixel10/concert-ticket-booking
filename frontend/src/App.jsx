import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import { Loading } from './components/StateMessage.jsx'
import { useAuth } from './context/AuthContext.jsx'
import AdminEvents from './pages/AdminEvents.jsx'
import Events from './pages/Events.jsx'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import MyBookings from './pages/MyBookings.jsx'
import Register from './pages/Register.jsx'

const SHOWCASE_ROUTES = ['/', '/login', '/register']

function Layout() {
  const { pathname } = useLocation()
  // Landing and auth pages show more of the photo
  const showcase = SHOWCASE_ROUTES.includes(pathname)
  const veil = showcase ? 'rgba(0,0,0,0.5), rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.84), rgba(0,0,0,0.93)'
  return (
    <div className="flex min-h-screen flex-col">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-black bg-cover bg-center"
        style={{ backgroundImage: `linear-gradient(${veil}), url(/concert.jpg)` }}
      />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-black">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className={showcase ? 'flex-1' : 'mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6'}>
        <Outlet />
      </main>
      <footer className="bg-black py-5 text-center text-sm text-muted">Stagedoor: concert tickets without the queue.</footer>
    </div>
  )
}

/** Only for signed-in people. admin limits it to admins. */
function RequireAuth({ admin = false }) {
  const { user, loading, isAdmin } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (admin && !isAdmin) return <Navigate to="/events" replace />
  return <Outlet />
}

/** Login/register/landing pages send signed-in people straight to the concerts. */
function GuestOnly() {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (user) return <Navigate to="/events" replace />
  return <Outlet />
}

function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-bold">We can’t find that page</h1>
      <Link to="/" className="btn btn-primary mt-6">Back to home</Link>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route element={<GuestOnly />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/events" element={<Events />} />
          <Route path="/bookings" element={<MyBookings />} />
        </Route>
        <Route element={<RequireAuth admin />}>
          <Route path="/admin" element={<AdminEvents />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
