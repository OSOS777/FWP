
import { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { AppContext } from '../context/AppContext'
import { saveData } from '../utils/storage'
import {
  isValidEmail,
  isValidPassword,
  passwordsMatch
} from '../utils/validation'

function Register() {
  const navigate = useNavigate()
  const { updateUser } = useContext(AppContext)

  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    gender: 'Male',
    goal: 'Lose Fat',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!isValidEmail(formData.email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!isValidPassword(formData.password)) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (!passwordsMatch(formData.password, formData.confirmPassword)) {
      setError('Passwords do not match.')
      return
    }

    const newUser = {
      id: Date.now(),
      name: formData.fullName,
      email: formData.email,
      dateOfBirth: formData.dob,
      gender: formData.gender,
      goal: formData.goal,
      height: 0,
      weight: 0,
      goals: [formData.goal],
      profileImage: ''
    }

    updateUser(newUser)

    // Simulate successful registration and login
    saveData('isLoggedIn', true)

    navigate('/')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">

      <main className="w-full max-w-lg bg-[#111C2E] border border-slate-700 rounded-2xl p-6 sm:p-8 space-y-6 my-8">

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-emerald-500">
            Create Account
          </h1>

          <p className="text-[#94A3B8] text-sm">
            Join us and start tracking your fitness journey.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label htmlFor="fullName" className="block text-sm font-semibold mb-2">
                Full Name
              </label>

              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                required
                className="w-full bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label htmlFor="dob" className="block text-sm font-semibold mb-2">
                Date of Birth
              </label>

              <input
                type="date"
                id="dob"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                required
                className="w-full bg-slate-800 border border-slate-600 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label htmlFor="gender" className="block text-sm font-semibold mb-2">
                Gender
              </label>

              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-600 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="goal" className="block text-sm font-semibold mb-2">
                Fitness Goal
              </label>

              <select
                id="goal"
                name="goal"
                value={formData.goal}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-600 text-slate-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option>Lose Fat</option>
                <option>Build Muscle</option>
                <option>Improve Fitness</option>
              </select>
            </div>

          </div>

          <div>
            <label htmlFor="regEmail" className="block text-sm font-semibold mb-2">
              Email
            </label>

            <input
              type="email"
              id="regEmail"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@example.com"
              required
              className="w-full bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label htmlFor="regPassword" className="block text-sm font-semibold mb-2">
                Password
              </label>

              <input
                type="password"
                id="regPassword"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                minLength="8"
                className="w-full bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-semibold mb-2">
                Confirm Password
              </label>

              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
                minLength="8"
                className="w-full bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

          </div>

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full mt-6 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold rounded-lg px-4 py-3 transition-colors"
          >
            Create Account
          </button>

        </form>

        <div className="text-center text-sm text-[#94A3B8]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-emerald-500 font-semibold hover:underline"
          >
            Login here
          </Link>
        </div>

      </main>
    </div>
  )
}

export default Register
