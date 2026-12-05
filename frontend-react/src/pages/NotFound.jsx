import Button from '../components/Button'

function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">

      <h1 className="text-7xl font-bold text-emerald-400 sm:text-8xl">
        404
      </h1>

      <h2 className="mt-4 text-2xl font-bold">
        Page Not Found
      </h2>

      <p className="mt-2 text-slate-400">
        Sorry, the page you are looking for does not exist.
      </p>

      <Button to="/" className="mt-6">
        Back to Home
      </Button>

    </div>
  )
}

export default NotFound