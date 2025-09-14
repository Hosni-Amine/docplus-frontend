export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL,
  TIMEOUT: 10000,
  HEADERS: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  },
  setAuthToken: token => {
    API_CONFIG.HEADERS['Authorization'] = `Bearer ${token}`
  }
}

console.log('🌐 API Config Debug:', {
  BASE_URL: API_CONFIG.BASE_URL,
  TIMEOUT: API_CONFIG.TIMEOUT,
  HEADERS: API_CONFIG.HEADERS,
  env: process.env.NODE_ENV,
  allEnvVars: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NODE_ENV: process.env.NODE_ENV
  }
})

// ** Environment-specific configurations
export const ENV_CONFIG = {
  development: {
    API_URL: process.env.NEXT_PUBLIC_API_URL,
    TIMEOUT: 15000
  },
  production: {
    API_URL: process.env.NEXT_PUBLIC_API_URL,
    TIMEOUT: 10000
  },
  test: {
    API_URL: process.env.NEXT_PUBLIC_API_URL,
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
