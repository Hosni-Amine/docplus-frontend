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
