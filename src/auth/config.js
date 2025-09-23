/**
 * Authentication Configuration
 * Centralized configuration for all auth-related settings
 */

export const AUTH_CONFIG = {
  // API Endpoints
  endpoints: {
    me: '/api/user/me',
    requestOTP: '/api/auth/request-otp',
    verifyOTP: '/api/auth/verify-otp'
  },

  // Storage Keys
  storage: {
    token: 'accessToken'
  },

  // Routes
  routes: {
    login: '/auth/login',
    home: '/dashboards/ecommerce',
    unauthorized: '/401'
  },

  // Default User Roles
  roles: {
    admin: 'ADMIN',
    client: 'client',
    user: 'USER'
  }
}

export default AUTH_CONFIG
