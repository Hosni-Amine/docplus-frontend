/**
 * Authentication Configuration
 * Centralized configuration for all auth-related settings
 */

export const AUTH_CONFIG = {
  // API Endpoints
  endpoints: {
    login: '/api/user',
    register: '/api/user',
    me: '/api/user/me',
    requestOTP: '/api/auth/request-otp',
    verifyOTP: '/api/auth/verify-otp',
    forgotPassword: '/api/auth/request-reset-password',
    resetPassword: '/api/auth/reset-password'
  },

  // Storage Keys
  storage: {
    token: 'accessToken',
    user: 'userData',
    refreshToken: 'refreshToken'
  },

  // Token Configuration
  token: {
    expiration: 'refreshToken', // 'logout' | 'refreshToken'
    refreshThreshold: 5 * 60 * 1000 // 5 minutes before expiry
  },

  // Routes
  routes: {
    login: '/login',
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
