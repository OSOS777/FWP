// Rough estimate: about 6 kcal per minute of training
export const CALORIES_PER_MINUTE = 6

const DAY_MS = 1000 * 60 * 60 * 24
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MUSCLE_COLORS = ['#10B981', '#38BDF8', '#F59E0B', '#A78BFA', '#F472B6', '#94A3B8', '#FB7185', '#2DD4BF']

// ----- date helpers -----

// Turns a date into "2026-12-05"
export function toKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function parseDate(text) {
  return new Date(text + 'T00:00:00')
}

export function getToday() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

// How many days ago was this date? (0 = today, negative = future)
export function daysAgo(text) {
  return Math.round((getToday() - parseDate(text)) / DAY_MS)
}

export function formatDate(text) {
  return parseDate(text).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

// ----- basic totals -----

export function getTotalWorkouts(workouts) {
  return workouts.length
}

export function getTotalDuration(workouts) {
  return workouts.reduce((total, workout) => {
    return total + workout.duration
  }, 0)
}

export function getAverageDuration(workouts) {
  if (workouts.length === 0) {
    return 0
  }

  return Math.round(getTotalDuration(workouts) / workouts.length)
}

export function getCompletionPercentage(completed, total) {
  if (total === 0) {
    return 0
  }

  return Math.round((completed / total) * 100)
}

export function getCalories(minutes) {
  return minutes * CALORIES_PER_MINUTE
}

// ----- filtering -----

// Finished workouts that already happened
export function getCompleted(workouts) {
  return workouts.filter((workout) => {
    return workout.completed && daysAgo(workout.date) >= 0
  })
}

// Finished workouts from the last N days (including today)
export function filterByDays(workouts, days) {
  return getCompleted(workouts).filter((workout) => {
    return daysAgo(workout.date) < days
  })
}

// ----- analysis -----

// How many days in a row the user trained
export function getStreak(workouts) {
  const dates = new Set(getCompleted(workouts).map((workout) => workout.date))

  const day = getToday()

  // If there is no workout today, start counting from yesterday
  if (!dates.has(toKey(day))) {
    day.setDate(day.getDate() - 1)
  }

  let streak = 0

  while (dates.has(toKey(day))) {
    streak++
    day.setDate(day.getDate() - 1)
  }

  return streak
}

// One item for each of the last 7 days
export function getWeekData(workouts) {
  const completed = getCompleted(workouts)
  const data = []

  for (let i = 6; i >= 0; i--) {
    const day = getToday()
    day.setDate(day.getDate() - i)

    const key = toKey(day)

    const minutes = completed
      .filter((workout) => workout.date === key)
      .reduce((total, workout) => total + workout.duration, 0)

    data.push({
      label: DAY_NAMES[day.getDay()],
      minutes: minutes,
      calories: getCalories(minutes)
    })
  }

  return data
}

// One item for each of the last 4 weeks
export function getMonthData(workouts) {
  const completed = getCompleted(workouts)
  const labels = ['3 wks ago', '2 wks ago', 'Last week', 'This week']

  return labels.map((label, index) => {
    const weekIndex = 3 - index

    const minutes = completed
      .filter((workout) => {
        const days = daysAgo(workout.date)
        return days >= weekIndex * 7 && days < weekIndex * 7 + 7
      })
      .reduce((total, workout) => total + workout.duration, 0)

    return {
      label: label,
      minutes: minutes,
      calories: getCalories(minutes)
    }
  })
}

// How many workouts trained each muscle (for the donut chart)
export function getMuscleData(workouts) {
  const counts = {}

  workouts.forEach((workout) => {
    if (!workout.muscleGroups) {
      return
    }

    workout.muscleGroups.forEach((muscle) => {
      counts[muscle] = (counts[muscle] || 0) + 1
    })
  })

  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .map((item, index) => ({
      ...item,
      fill: MUSCLE_COLORS[index % MUSCLE_COLORS.length]
    }))
}

// Small facts shown in the Insights card
export function getInsights(workouts) {
  const completed = getCompleted(workouts)

  // Best day in the last 7 days
  const week = getWeekData(workouts)
  const best = week.reduce((top, day) => (day.minutes > top.minutes ? day : top), week[0])

  // This week compared with the week before
  const thisWeek = completed
    .filter((workout) => daysAgo(workout.date) < 7)
    .reduce((total, workout) => total + workout.duration, 0)

  const lastWeek = completed
    .filter((workout) => daysAgo(workout.date) >= 7 && daysAgo(workout.date) < 14)
    .reduce((total, workout) => total + workout.duration, 0)

  const change = lastWeek === 0
    ? null
    : Math.round(((thisWeek - lastWeek) / lastWeek) * 100)

  // Muscle trained the most in the last 30 days
  const muscles = getMuscleData(filterByDays(workouts, 30))

  return {
    bestDay: best.minutes > 0 ? best : null,
    change: change,
    topMuscle: muscles.length > 0 ? muscles[0].name : null,
    average: getAverageDuration(completed)
  }
}

// Weight points for the line chart, oldest first
export function getWeightData(measurements) {
  return [...measurements]
    .sort((a, b) => parseDate(a.date) - parseDate(b.date))
    .map((measurement) => ({
      date: parseDate(measurement.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      }),
      weight: measurement.weight
    }))
}

// The next workout that is planned and not done yet
export function getNextWorkout(workouts) {
  const upcoming = workouts
    .filter((workout) => !workout.completed && daysAgo(workout.date) <= 0)
    .sort((a, b) => parseDate(a.date) - parseDate(b.date))

  return upcoming[0] || null
}

// The latest finished workouts
export function getRecentWorkouts(workouts, count) {
  return getCompleted(workouts)
    .sort((a, b) => parseDate(b.date) - parseDate(a.date))
    .slice(0, count)
}