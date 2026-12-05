import { BrowserRouter, Routes, Route } from 'react-router-dom'

import AppProvider from './context/AppContext'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import NotFound from './pages/NotFound'

import ExerciseLibrary from './pages/ExerciseLibrary'
import ExerciseDetails from './pages/ExerciseDetails'

import Login from './pages/Login'
import Register from './pages/Register'
import Measurements from './pages/Measurements'
import Workout from './pages/Workout'

function App() {
  return (
    <AppProvider>
      <BrowserRouter>

        <Navbar />

        <main className="min-h-screen p-4 sm:p-6 lg:p-8">

          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/profile" element={<Profile />} />

            <Route path="/edit-profile" element={<EditProfile />} />

            <Route path="*" element={<NotFound />} />

            <Route path="/exercises" element={<ExerciseLibrary />} />
            <Route path="/exercises/:id" element={<ExerciseDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/measurements" element={<Measurements />} />
            <Route path="/workout" element={<Workout />} />
          </Routes>

        </main>

        <Footer />

      </BrowserRouter>
    </AppProvider>
  )
}

export default App