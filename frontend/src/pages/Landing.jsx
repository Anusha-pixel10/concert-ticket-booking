import { Link } from 'react-router-dom'

/** Signed-out home page: a big serif headline over the concert photo. */
export default function Landing() {
  return (
    <section className="mx-auto flex min-h-[68vh] max-w-6xl items-center px-4 py-16 sm:px-6">
      <div className="max-w-xl">
        <h1 className="text-5xl font-bold leading-[1.1] sm:text-6xl">Your next favourite night is on sale.</h1>
        <p className="mt-5 text-lg text-white/90">Browse upcoming concerts, pick your tickets and keep every booking in one place.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/register" className="btn btn-primary !px-6 !py-3 text-base">Create free account</Link>
          <Link to="/login" className="btn btn-secondary !px-6 !py-3 text-base">Sign in</Link>
        </div>
      </div>
    </section>
  )
}
