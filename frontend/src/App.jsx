
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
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

  const isConnected =
    backendStatus.toLowerCase() === 'healthy' ||
    backendStatus.toLowerCase() === 'connected'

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
      theme: 'heart',
      number: '01',
    },
    {
      icon: '🩸',
      name: 'Diabetes',
      description:
        'Estimate diabetes risk using glucose levels and other health indicators.',
      path: '/diabetes',
      theme: 'diabetes',
      number: '02',
    },
    {
      icon: '🔬',
      name: 'Breast Cancer',
      description:
        'Analyze tumor measurements using machine learning classification.',
      path: '/breast-cancer',
      theme: 'cancer',
      number: '03',
    },
  ]

  return (
    <div className="app">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">✚</div>

          <div>
            <h2 className="logo">Diagnova</h2>
            <p className="brand-caption">
              INTELLIGENT HEALTHCARE
            </p>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          <NavLink to="/" end>
            <span>▦</span> Dashboard
          </NavLink>

          <NavLink to="/heart-disease">
            <span>♡</span> Heart Disease
          </NavLink>

          <NavLink to="/diabetes">
            <span>✚</span> Diabetes
          </NavLink>

          <NavLink to="/breast-cancer">
            <span>⚕</span> Breast Cancer
          </NavLink>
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
            <p className="topbar-label">OVERVIEW</p>
            <h3>Dashboard</h3>
            <p>Your intelligent healthcare workspace</p>
          </div>

          <div className="topbar-right">

            <div
              className={`backend-badge ${
                isConnected ? 'online' : 'offline'
              }`}
            >
              <span className="status-dot"></span>
              Backend {backendStatus}
            </div>

            <div className="profile">U</div>

          </div>

        </header>

        {logoutError && (
          <p className="auth-error">{logoutError}</p>
        )}

        <section className="welcome">

          <div className="welcome-content">

            <p className="welcome-tag">
              WELCOME TO DIAGNOVA
            </p>

            <h1>
              Smarter Insights.
              <br />
              Better Health Awareness.
            </h1>

            <p>
              Explore AI-powered disease prediction using
              machine learning and medical data.
            </p>

            <Link
              to="/heart-disease"
              className="welcome-button"
            >
              Explore Predictions →
            </Link>

          </div>

          <div className="welcome-icon">🩺</div>

          <div className="welcome-decoration"></div>

        </section>

        <section className="stats-grid">

          <article className="stat-card">

            <div className="stat-icon blue-stat">🧠</div>

            <div>
              <p>AI Technology</p>
              <h2>ML Powered</h2>
              <span>Machine learning based</span>
            </div>

          </article>

          <article className="stat-card">

            <div className="stat-icon teal-stat">📊</div>

            <div>
              <p>Prediction Modules</p>
              <h2>03</h2>
              <span>Available disease models</span>
            </div>

          </article>

          <article className="stat-card">

            <div className="stat-icon purple-stat">🔗</div>

            <div>
              <p>Backend Connection</p>
              <h2>{isConnected ? 'Online' : 'Offline'}</h2>
              <span>{backendStatus}</span>
            </div>

          </article>

        </section>

        <section className="overview">

          <div className="section-heading">

            <div>
              <p className="section-tag">OUR SERVICES</p>

              <h2>Explore Prediction Models</h2>

              <p className="section-description">
                Choose a prediction module to get started.
              </p>
            </div>

            <span className="model-count">03 MODELS</span>

          </div>

          <div className="disease-grid">

            {diseases.map((disease) => (

              <article
                className={`disease-card ${disease.theme}`}
                key={disease.name}
              >

                <div className="card-top">

                  <div className="disease-icon">
                    {disease.icon}
                  </div>

                  <span className="card-number">
                    {disease.number}
                  </span>

                </div>

                <h3>{disease.name}</h3>

                <p>{disease.description}</p>

                <Link
                  className="card-link"
                  to={disease.path}
                >
                  Start Prediction <span>→</span>
                </Link>

              </article>

            ))}

          </div>

        </section>

        <section className="info-section" id="about">

          <p className="section-tag">
            ABOUT THE PLATFORM
          </p>

          <h2>About Diagnova</h2>

          <p>
            Diagnova is an educational machine learning
            project that demonstrates classification techniques
            using structured medical datasets to estimate
            disease risk.
          </p>

        </section>

        <footer>

          <p>
            © 2026 Diagnova | CodeAlpha Internship Project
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

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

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
