import { useContext } from 'react'
import { Link } from 'react-router-dom'

import { AppContext } from '../context/AppContext'
import DataCard from '../components/DataCard'
import Button from '../components/Button'
import {
  filterByDays,
  getTotalDuration,
  getStreak,
  getNextWorkout,
  formatDate
} from '../utils/calculations'

// How many workouts the user wants per week
const WEEKLY_GOAL = 4

const quickLinks = [
  { title: 'Exercise Library', text: 'Browse and search exercises.', path: '/exercises', icon: '🏋️' },
  { title: 'Start a Workout', text: 'Log sets, reps and rest time.', path: '/workout', icon: '⏱️' },
  { title: 'Measurements', text: 'Track your weight and body size.', path: '/measurements', icon: '📏' },
  { title: 'Dashboard', text: 'See your charts and insights.', path: '/dashboard', icon: '📊' }
]

function getGreeting() {
  const hour = new Date().getHours()

  if (hour < 12) {
    return 'Good morning'
  }

  if (hour < 18) {
    return 'Good afternoon'
  }

  return 'Good evening'
}

function Home() {
  const { user, workouts } = useContext(AppContext)

  // Numbers for the last 7 days
  const thisWeek = filterByDays(workouts, 7)
  const weekMinutes = getTotalDuration(thisWeek)
  const streak = getStreak(workouts)
  const nextWorkout = getNextWorkout(workouts)

  const goalPercent = Math.min(100, Math.round((thisWeek.length / WEEKLY_GOAL) * 100))

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Welcome */}
      <section>
        <p className="mb-2 text-emerald-400">
          YOUR FITNESS JOURNEY
        </p>

        <h1 className="text-3xl font-bold sm:text-4xl">
          {getGreeting()}, {user.name.split(' ')[0]}!
        </h1>

        <p className="mt-2 text-slate-400">
          Keep going! Every workout brings you closer to your goal.
        </p>
      </section>

      {/* This week */}
      <section>
        <h2 className="mb-4 text-xl font-semibold">
          Last 7 Days
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <DataCard
            icon="🏋️"
            title="Workouts Completed"
            value={thisWeek.length}
            description="This week"
          />

          <DataCard
            icon="⏱️"
            title="Workout Duration"
            value={`${weekMinutes} min`}
            description="Total this week"
          />

          <DataCard
            icon="⚡"
            title="Current Streak"
            value={`${streak} ${streak === 1 ? 'day' : 'days'}`}
            description="Days in a row"
          />

        </div>
      </section>

      {/* Weekly goal */}
      <section className="rounded-xl border border-slate-700 bg-slate-900 p-5">

        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Weekly Goal</h2>

          <p className="text-sm text-slate-400">
            {thisWeek.length} of {WEEKLY_GOAL} workouts
          </p>
        </div>

        <div
          role="progressbar"
          aria-label="Weekly goal progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={goalPercent}
          className="h-3 overflow-hidden rounded-full bg-slate-700"
        >
          <div
            className="h-3 rounded-full bg-emerald-500 transition-all duration-700"
            style={{ width: `${goalPercent}%` }}
          />
        </div>

        <p className="mt-3 text-sm text-slate-400">
          {goalPercent >= 100
            ? 'Goal reached! Great job this week 🎉'
            : `${WEEKLY_GOAL - thisWeek.length} more ${WEEKLY_GOAL - thisWeek.length === 1 ? 'workout' : 'workouts'} to reach your goal.`}
        </p>

      </section>

      {/* Next workout */}
      <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">

        <p className="text-sm font-semibold text-emerald-400">
          YOUR NEXT WORKOUT
        </p>

        {nextWorkout ? (
          <>
            <h2 className="mt-2 text-2xl font-bold">
              {nextWorkout.name}
            </h2>

            <p className="mt-2 text-slate-400">
              Planned for {formatDate(nextWorkout.date)}. Get ready!
            </p>

            <div className="mt-4 flex flex-wrap gap-5 text-sm text-slate-300">
              <p>Duration: {nextWorkout.duration} minutes</p>
              <p>Exercises: {nextWorkout.exercises}</p>
            </div>

            <Button to="/workout" className="mt-6">
              Start Workout
            </Button>
          </>
        ) : (
          <>
            <h2 className="mt-2 text-2xl font-bold">
              No Upcoming Workouts
            </h2>

            <p className="mt-2 text-slate-400">
              You have nothing planned. Start a new workout to keep your streak.
            </p>

            <Button to="/workout" className="mt-6">
              Start a Workout
            </Button>
          </>
        )}

      </section>

      {/* Quick links */}
      <section>
        <h2 className="mb-4 text-xl font-semibold">
          Quick Access
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="group rounded-xl border border-slate-700 bg-slate-900 p-5 transition duration-200 hover:-translate-y-1 hover:border-emerald-500/60 focus-visible:outline-2 focus-visible:outline-emerald-400"
            >
              <span aria-hidden="true" className="text-2xl">
                {link.icon}
              </span>

              <h3 className="mt-3 font-semibold group-hover:text-emerald-400">
                {link.title}
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                {link.text}
              </p>
            </Link>
          ))}
        </div>
      </section>

    </div>
  )
}

export default Home