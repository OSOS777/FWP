import { useContext, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  AreaChart,
  Area
} from 'recharts'

import { AppContext } from '../context/AppContext'
import DataCard from '../components/DataCard'
import PageHeader from '../components/PageHeader'
import SegmentedControl from '../components/SegmentedControl'
import Button from '../components/Button'
import Modal from '../components/Modal'
import {
  filterByDays,
  getTotalDuration,
  getCalories,
  getStreak,
  getWeekData,
  getMonthData,
  getMuscleData,
  getInsights,
  getWeightData,
  getRecentWorkouts,
  formatDate
} from '../utils/calculations'

const RANGE_OPTIONS = [
  { value: 'week', label: '7 days' },
  { value: 'month', label: '30 days' }
]

const METRIC_OPTIONS = [
  { value: 'minutes', label: 'Minutes' },
  { value: 'calories', label: 'Calories' }
]

// Look of the chart tooltips and axes (matches the dark theme)
const tooltipStyle = {
  background: '#0F172A',
  border: '1px solid #334155',
  borderRadius: 8
}

const axisTick = { fill: '#94A3B8', fontSize: 12 }

function Dashboard() {
  const { workouts, measurements, deleteWorkout } = useContext(AppContext)

  const [range, setRange] = useState('week')
  const [metric, setMetric] = useState('minutes')
  const [workoutToDelete, setWorkoutToDelete] = useState(null)

  // ----- numbers for the selected range -----
  const days = range === 'week' ? 7 : 30
  const inRange = filterByDays(workouts, days)

  const totalMinutes = getTotalDuration(inRange)
  const streak = getStreak(workouts)

  const chartData = range === 'week' ? getWeekData(workouts) : getMonthData(workouts)
  const muscleData = getMuscleData(inRange)
  const muscleTotal = muscleData.reduce((total, item) => total + item.value, 0)

  const insights = getInsights(workouts)
  const weightData = getWeightData(measurements)
  const recent = getRecentWorkouts(workouts, 5)

  // Weight change from the first to the last measurement
  let weightChange = null
  if (weightData.length >= 2) {
    const first = weightData[0].weight
    const last = weightData[weightData.length - 1].weight
    weightChange = Math.round((last - first) * 10) / 10
  }

  const rangeText = range === 'week' ? 'Last 7 days' : 'Last 30 days'
  const metricUnit = metric === 'minutes' ? 'min' : 'kcal'

  function confirmDelete() {
    deleteWorkout(workoutToDelete.id)
    setWorkoutToDelete(null)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      <PageHeader
        title="Dashboard"
        description="Track your fitness progress and activity."
      >
        <SegmentedControl
          label="Choose a time range"
          options={RANGE_OPTIONS}
          value={range}
          onChange={setRange}
        />
      </PageHeader>

      {/* Summary cards */}
      <section
        aria-label="Summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <DataCard
          icon="🏋️"
          title="Workouts"
          value={inRange.length}
          description={rangeText}
        />

        <DataCard
          icon="⏱️"
          title="Total Time"
          value={`${totalMinutes} min`}
          description={rangeText}
        />

        <DataCard
          icon="🔥"
          title="Calories Burned"
          value={getCalories(totalMinutes).toLocaleString()}
          description="Estimate, about 6 kcal per minute"
        />

        <DataCard
          icon="⚡"
          title="Current Streak"
          value={`${streak} ${streak === 1 ? 'day' : 'days'}`}
          description="Days in a row"
        />
      </section>

      {/* Bar chart and donut chart */}
      <section className="grid gap-6 lg:grid-cols-3">

        <article className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6 lg:col-span-2">

          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                {range === 'week' ? 'Daily Activity' : 'Weekly Activity'}
              </h2>

              <p className="text-sm text-slate-400">
                {metric === 'minutes' ? 'Workout minutes' : 'Estimated calories burned'}
              </p>
            </div>

            <SegmentedControl
              label="Choose what the chart shows"
              options={METRIC_OPTIONS}
              value={metric}
              onChange={setMetric}
            />
          </div>

          <div
            className="h-60 w-full sm:h-72"
            role="img"
            aria-label={`Bar chart of ${metric} for the selected time range`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" vertical={false} />

                <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />

                <YAxis tick={axisTick} axisLine={false} tickLine={false} allowDecimals={false} />

                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                  contentStyle={tooltipStyle}
                  labelStyle={{ color: '#F8FAFC' }}
                  itemStyle={{ color: '#34D399' }}
                  formatter={(value) => [`${value} ${metricUnit}`, metric === 'minutes' ? 'Duration' : 'Calories']}
                />

                <Bar dataKey={metric} fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </article>

        <article className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6">

          <h2 className="text-xl font-semibold">Muscle Groups</h2>
          <p className="mb-4 text-sm text-slate-400">{rangeText}</p>

          {muscleData.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-700 p-6 text-center text-slate-400">
              No workouts in this period.
            </p>
          ) : (
            <>
              <div
                className="relative h-52 w-full"
                role="img"
                aria-label="Donut chart of workouts by muscle group"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={muscleData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="60%"
                      outerRadius="90%"
                      paddingAngle={3}
                      stroke="none"
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      itemStyle={{ color: '#E2E8F0' }}
                      formatter={(value, name) => [`${value} sessions`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Number in the middle of the donut */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold">{inRange.length}</p>
                  <p className="text-xs text-slate-400">workouts</p>
                </div>
              </div>

              <ul className="mt-4 space-y-2 text-sm">
                {muscleData.map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-slate-300">
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: item.fill }}
                      />
                      {item.name}
                    </span>

                    <span className="text-slate-400">
                      {item.value} ({Math.round((item.value / muscleTotal) * 100)}%)
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}

        </article>

      </section>

      {/* Weight chart and insights */}
      <section className="grid gap-6 lg:grid-cols-3">

        <article className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6 lg:col-span-2">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Weight Progress</h2>
              <p className="text-sm text-slate-400">From your body measurements</p>
            </div>

            {weightChange !== null && (
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  weightChange <= 0
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                {weightChange > 0 ? '+' : ''}{weightChange} kg
              </span>
            )}
          </div>

          {weightData.length < 2 ? (
            <div className="rounded-lg border border-dashed border-slate-700 p-6 text-center text-slate-400">
              <p>Add at least two measurements to see your weight trend.</p>

              <Button to="/measurements" variant="outline" className="mt-4">
                Add measurement
              </Button>
            </div>
          ) : (
            <div
              className="h-60 w-full sm:h-64"
              role="img"
              aria-label="Area chart of your weight over time"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weightData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid stroke="#334155" strokeDasharray="3 3" vertical={false} />

                  <XAxis dataKey="date" tick={axisTick} axisLine={false} tickLine={false} />

                  <YAxis
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                    domain={['dataMin - 1', 'dataMax + 1']}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: '#F8FAFC' }}
                    itemStyle={{ color: '#34D399' }}
                    formatter={(value) => [`${value} kg`, 'Weight']}
                  />

                  <Area
                    type="monotone"
                    dataKey="weight"
                    stroke="#10B981"
                    strokeWidth={3}
                    fill="url(#weightFill)"
                    dot={{ r: 4, fill: '#10B981' }}
                    activeDot={{ r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

        </article>

        <article className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6">

          <h2 className="mb-4 text-xl font-semibold">Insights</h2>

          <ul className="space-y-4">

            <li className="flex items-start gap-3">
              <span aria-hidden="true" className="text-xl">🏆</span>
              <div>
                <p className="text-sm text-slate-400">Best day (last 7 days)</p>
                <p className="font-semibold">
                  {insights.bestDay
                    ? `${insights.bestDay.label} · ${insights.bestDay.minutes} min`
                    : 'No workouts yet'}
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span aria-hidden="true" className="text-xl">📈</span>
              <div>
                <p className="text-sm text-slate-400">This week vs last week</p>
                <p className="font-semibold">
                  {insights.change === null
                    ? 'Not enough data yet'
                    : `${insights.change > 0 ? '+' : ''}${insights.change}% training time`}
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span aria-hidden="true" className="text-xl">💪</span>
              <div>
                <p className="text-sm text-slate-400">Most trained muscle (30 days)</p>
                <p className="font-semibold">{insights.topMuscle || 'No data yet'}</p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span aria-hidden="true" className="text-xl">⏳</span>
              <div>
                <p className="text-sm text-slate-400">Average workout length</p>
                <p className="font-semibold">{insights.average} min</p>
              </div>
            </li>

          </ul>

        </article>

      </section>

      {/* Recent workouts */}
      <section className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6">

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Recent Workouts</h2>

          <Button to="/workout" className="py-2 text-sm">
            + New workout
          </Button>
        </div>

        {recent.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-700 p-6 text-center text-slate-400">
            No workouts yet. Start your first one!
          </p>
        ) : (
          <ul className="divide-y divide-slate-700">
            {recent.map((workout) => (
              <li
                key={workout.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium">{workout.name}</p>

                  <p className="text-sm text-slate-400">
                    {formatDate(workout.date)} · {workout.duration} min · {workout.exercises} exercises
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setWorkoutToDelete(workout)}
                  aria-label={`Delete ${workout.name} from ${formatDate(workout.date)}`}
                  className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-200 transition-colors hover:border-red-400 hover:text-red-400 focus-visible:outline-2 focus-visible:outline-emerald-400"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}

      </section>

      {/* Delete confirmation */}
      <Modal
        isOpen={workoutToDelete !== null}
        onClose={() => setWorkoutToDelete(null)}
        title="Delete this workout?"
      >
        <p className="text-slate-300">
          "{workoutToDelete?.name}" will be removed and your charts will update. This cannot be undone.
        </p>

        <div className="mt-6 flex gap-3">
          <Button variant="danger" onClick={confirmDelete}>
            Delete
          </Button>

          <Button variant="outline" onClick={() => setWorkoutToDelete(null)}>
            Cancel
          </Button>
        </div>
      </Modal>

    </div>
  )
}

export default Dashboard