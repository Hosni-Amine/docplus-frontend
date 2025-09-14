export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
  TIMEOUT: 10000,
  HEADERS: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  },
  setAuthToken: token => {
    API_CONFIG.HEADERS['Authorization'] = `Bearer ${token}`
  }
}

// ** Environment-specific configurations
export const ENV_CONFIG = {
  development: {
    API_URL: 'http://localhost:4000',
    TIMEOUT: 15000
  },
  production: {
    API_URL: process.env.NEXT_PUBLIC_API_URL,
    TIMEOUT: 10000
  },
  test: {
    API_URL: 'http://localhost:4000',
    TIMEOUT: 5000
  }
}

// ** Get current environment config
export const getCurrentConfig = () => {
  const env = process.env.NODE_ENV || 'development'

  return {
    ...API_CONFIG,
    ...ENV_CONFIG[env]
  }
}
