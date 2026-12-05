import { createContext, useState, useEffect } from 'react'

import demoUser from '../data/user'
import workoutData from '../data/workouts'
import exerciseData from '../data/exercises'
import measurementData from '../data/measurements'

import { saveData, getData } from '../utils/storage'
import { calculateAge } from '../utils/validation'

// Create shared context
export const AppContext = createContext()

// The password should never be sent to the pages
function removePassword(account) {
  const safeUser = { ...account }
  delete safeUser.password
  return safeUser
}

function AppProvider({ children }) {

  // All registered accounts
  const [users, setUsers] = useState(() => {
    return getData('fwp_users') || [demoUser]
  })

  // The id of the logged in account (null = nobody is logged in)
  const [sessionId, setSessionId] = useState(() => {
    return getData('fwp_session')
  })

  const [workouts, setWorkouts] = useState(() => {
    return getData('workouts_v3') || workoutData
  })

  const [exercises, setExercises] = useState(() => {
    return getData('exercises') || exerciseData
  })

  const [measurements, setMeasurements] = useState(() => {
    return getData('measurements') || measurementData
  })

  // The current user, or null when logged out
  const currentAccount = users.find((account) => account.id === sessionId)
  const user = currentAccount ? removePassword(currentAccount) : null

  // Save data whenever it changes
  useEffect(() => {
    saveData('fwp_users', users)
  }, [users])

  useEffect(() => {
    saveData('fwp_session', sessionId)
  }, [sessionId])

  useEffect(() => {
    saveData('workouts_v3', workouts)
  }, [workouts])

  useEffect(() => {
    saveData('exercises', exercises)
  }, [exercises])

  useEffect(() => {
    saveData('measurements', measurements)
  }, [measurements])

  // ----- authentication -----

  // Returns an error message, or null if the login worked
  function login(email, password) {
    const found = users.find((account) => {
      return (
        account.email.toLowerCase() === email.trim().toLowerCase() &&
        account.password === password
      )
    })

    if (!found) {
      return 'Email or password is incorrect.'
    }

    setSessionId(found.id)
    return null
  }

  // Returns an error message, or null if the account was created
  function register(values) {
    const emailTaken = users.some((account) => {
      return account.email.toLowerCase() === values.email.trim().toLowerCase()
    })

    if (emailTaken) {
      return 'An account with this email already exists.'
    }

    const newAccount = {
      id: Date.now(),
      name: values.fullName.trim(),
      email: values.email.trim(),
      password: values.password,
      dateOfBirth: values.dob,
      age: calculateAge(values.dob),
      gender: values.gender,
      goal: values.goal,
      height: 0,
      weight: 0,
      goals: [values.goal],
      profileImage: ''
    }

    setUsers((currentUsers) => [...currentUsers, newAccount])
    setSessionId(newAccount.id)
    return null
  }

  function logout() {
    setSessionId(null)
  }

  // Update the logged in user (the password stays as it is)
  function updateUser(changes) {
    setUsers((currentUsers) =>
      currentUsers.map((account) =>
        account.id === sessionId ? { ...account, ...changes } : account
      )
    )
  }

  // ----- workouts -----

  function addWorkout(workout) {
    setWorkouts((currentWorkouts) => [...currentWorkouts, workout])
  }

  function updateWorkout(updatedWorkout) {
    setWorkouts((currentWorkouts) =>
      currentWorkouts.map((workout) =>
        workout.id === updatedWorkout.id ? updatedWorkout : workout
      )
    )
  }

  function deleteWorkout(id) {
    setWorkouts((currentWorkouts) =>
      currentWorkouts.filter((workout) => workout.id !== id)
    )
  }

  // ----- exercises -----

  function addExercise(exercise) {
    setExercises((currentExercises) => [...currentExercises, exercise])
  }

  function updateExercise(updatedExercise) {
    setExercises((currentExercises) =>
      currentExercises.map((exercise) =>
        exercise.id === updatedExercise.id ? updatedExercise : exercise
      )
    )
  }

  function deleteExercise(id) {
    setExercises((currentExercises) =>
      currentExercises.filter((exercise) => exercise.id !== id)
    )
  }

  // ----- measurements -----

  function addMeasurement(measurement) {
    setMeasurements((currentMeasurements) => [...currentMeasurements, measurement])
  }

  function updateMeasurement(updatedMeasurement) {
    setMeasurements((currentMeasurements) =>
      currentMeasurements.map((measurement) =>
        measurement.id === updatedMeasurement.id ? updatedMeasurement : measurement
      )
    )
  }

  function deleteMeasurement(id) {
    setMeasurements((currentMeasurements) =>
      currentMeasurements.filter((measurement) => measurement.id !== id)
    )
  }

  // Share data and functions with all pages
  const value = {
    user,
    login,
    register,
    logout,
    updateUser,

    workouts,
    setWorkouts,
    addWorkout,
    updateWorkout,
    deleteWorkout,

    exercises,
    setExercises,
    addExercise,
    updateExercise,
    deleteExercise,

    measurements,
    setMeasurements,
    addMeasurement,
    updateMeasurement,
    deleteMeasurement
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export default AppProvider