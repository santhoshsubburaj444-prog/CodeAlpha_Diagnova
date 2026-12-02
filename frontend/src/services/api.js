
const API_BASE_URL = 'http://localhost:5000';

// Backend health check
export async function checkBackend() {
  const response = await fetch(`${API_BASE_URL}/api/health`);

  if (!response.ok) {
    throw new Error('Backend connection failed');
  }

  return await response.json();
}

// User Registration
export async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Registration failed');
  }

  return data;
}

// User Login
export async function loginUser(credentials) {
  const response = await fetch(`${API_BASE_URL}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Login failed');
  }

  return data;
}

// Check logged-in user
export async function getCurrentUser() {
  const response = await fetch(`${API_BASE_URL}/api/me`, {
    credentials: 'include',
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Unable to verify login');
  }

  return await response.json();
}

// User Logout
export async function logoutUser() {
  const response = await fetch(`${API_BASE_URL}/api/logout`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Logout failed');
  }

  return await response.json();
}

// Breast Cancer Prediction
export async function predictBreastCancer(formData) {
  const response = await fetch(
    `${API_BASE_URL}/api/breast-cancer/predict`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(formData),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || 'Prediction failed');
  }

  return result;
}
