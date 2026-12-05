
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { saveData } from '../utils/storage'
import { isValidEmail, isValidPassword } from '../utils/validation'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!isValidPassword(password)) {
      setError('Password must contain at least 8 characters.')
      return
    }

    // Simulate login
    saveData('isLoggedIn', true)

    setError('')
    navigate('/')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <main className="w-full max-w-md bg-[#111C2E] border border-slate-700 rounded-2xl p-6 sm:p-8 space-y-6">

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-emerald-500">
            Fitness Planner
          </h1>

          <p className="text-[#94A3B8] text-sm">
            Welcome back! Please login to your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label htmlFor="email" className="block text-sm font-semibold mb-2">
              Email
            </label>

            <input
              type="email"
              id="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              required
              className="w-full bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold mb-2">
              Password
            </label>

            <input
              type="password"
              id="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
              minLength="8"
              className="w-full bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setError('Password recovery is not available yet.')}
              className="text-sm text-[#38BDF8] hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold rounded-lg px-4 py-3 transition-colors"
          >
            Login
          </button>

        </form>

        <div className="text-center text-sm text-[#94A3B8]">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="text-emerald-500 font-semibold hover:underline"
          >
            Register here
          </Link>
        </div>

      </main>
    </div>
  )
}

export default Login
