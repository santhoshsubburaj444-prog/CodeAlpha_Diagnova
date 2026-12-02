
import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { getCurrentUser } from '../services/api'

function ProtectedRoute() {
  const [authenticated, setAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    getCurrentUser()
      .then((data) => {
        if (active) {
          setAuthenticated(data?.authenticated === true)
        }
      })
      .catch(() => {
        if (active) {
          setAuthenticated(false)
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return <div>Checking authentication...</div>
  }

  return authenticated
    ? <Outlet />
    : <Navigate to="/login" replace />
}

export default ProtectedRoute
