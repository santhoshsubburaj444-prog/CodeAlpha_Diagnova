
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
} from 'react-router-dom'

import { useEffect, useState } from 'react'

import HeartDisease from './pages/HeartDisease'
import Diabetes from './pages/Diabetes'
import BreastCancer from './pages/BreastCancer'

import Login from './auth/Login'
import Register from './auth/Register'
import ProtectedRoute from './components/ProtectedRoute'

import {
  checkBackend,
  logoutUser,
} from './services/api'

import './App.css'


function Dashboard() {
  const navigate = useNavigate()

  const [backendStatus, setBackendStatus] = useState('Checking...')
  const [logoutError, setLogoutError] = useState('')

  useEffect(() => {
    checkBackend()
      .then((data) => {
        setBackendStatus(data.status)
      })
      .catch(() => {
        setBackendStatus('Disconnected')
      })
  }, [])

  const handleLogout = async () => {
    setLogoutError('')

    try {
      await logoutUser()

      localStorage.removeItem('isAuthenticated')

      navigate('/login', { replace: true })

    } catch (error) {
      setLogoutError(error.message || 'Logout failed')
    }
  }

  const diseases = [
    {
      icon: '❤️',
      name: 'Heart Disease',
      description:
        'Evaluate heart health using clinical parameters and medical data.',
      path: '/heart-disease',
    },
    {
      icon: '🩸',
      name: 'Diabetes',
      description:
        'Estimate diabetes risk using glucose levels and other health indicators.',
      path: '/diabetes',
    },
    {
      icon: '🔬',
      name: 'Breast Cancer',
      description:
        'Analyze tumor measurements using machine learning classification.',
      path: '/breast-cancer',
    },
  ]

  return (
    <div className="app">

      <aside className="sidebar">

        <h2 className="logo">
          MediPredict <span>AI</span>
        </h2>

        <p className="menu-label">MENU</p>

        <nav>
          <Link to="/">▦ Dashboard</Link>
          <Link to="/heart-disease">♡ Heart Disease</Link>
          <Link to="/diabetes">✚ Diabetes</Link>
          <Link to="/breast-cancer">⚕ Breast Cancer</Link>
        </nav>

        <div className="sidebar-bottom">
          <a href="#about">ⓘ About Project</a>

          <button
            type="button"
            onClick={handleLogout}
            className="logout-button"
          >
            ↪ Logout
          </button>
        </div>

      </aside>

      <main className="main-content">

        <header className="topbar">

          <div>
            <h3>Dashboard</h3>
            <p>AI-Powered Disease Prediction System</p>
            <p>Backend Status: {backendStatus}</p>

            {logoutError && (
              <p className="auth-error">{logoutError}</p>
            )}
          </div>

          <div className="profile">U</div>

        </header>

        <section className="welcome">

          <div>
            <p className="welcome-tag">
              WELCOME TO MEDIPREDICT AI
            </p>

            <h1>
              Take a step towards
              <br />
              better health.
            </h1>

            <p>
              Use machine learning to explore disease risk
              predictions based on medical data.
            </p>
          </div>

          <div className="welcome-icon">🩺</div>

        </section>

        <section className="overview">

          <h2>Prediction Services</h2>

          <p className="section-description">
            Select a disease to begin your health prediction.
          </p>

          <div className="disease-grid">

            {diseases.map((disease) => (
              <article
                className="disease-card"
                key={disease.name}
              >

                <div className="disease-icon">
                  {disease.icon}
                </div>

                <h3>{disease.name}</h3>

                <p>{disease.description}</p>

                <Link
                  className="card-link"
                  to={disease.path}
                >
                  Start Prediction →
                </Link>

              </article>
            ))}

          </div>

        </section>

        <section className="info-section" id="about">

          <h2>About MediPredict AI</h2>

          <p>
            MediPredict AI is an educational machine learning
            project that demonstrates classification techniques
            using structured medical datasets to estimate
            disease risk.
          </p>

        </section>

        <footer>
          <p>
            © 2026 MediPredict AI | CodeAlpha Internship Project
          </p>

          <p>
            For educational purposes only. Not a medical diagnosis.
          </p>
        </footer>

      </main>

    </div>
  )
}


function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Public authentication pages */}

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />


        {/* Protected application pages */}

        <Route element={<ProtectedRoute />}>

          <Route path="/" element={<Dashboard />} />

          <Route
            path="/heart-disease"
            element={<HeartDisease />}
          />

          <Route
            path="/diabetes"
            element={<Diabetes />}
          />

          <Route
            path="/breast-cancer"
            element={<BreastCancer />}
          />

        </Route>

      </Routes>

    </BrowserRouter>
  )
}

export default App
