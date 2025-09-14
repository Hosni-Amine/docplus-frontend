/* eslint-disable */
const path = require('path')

/** @type {import('next').NextConfig} */

// Remove this if you're not using Fullcalendar features

module.exports = {
  trailingSlash: true,
  reactStrictMode: false,
  async rewrites() {
    return [
      {
        source: '/api/auth/:path*',
        destination: 'https://docplus-backend-9lvk.onrender.com/api/auth/:path*'
      },
      {
        source: '/api/user/:path*',
        destination: 'https://docplus-backend-9lvk.onrender.com/api/user/:path*'
      },
      {
        source: '/api/table/:path*',
        destination: 'https://docplus-backend-9lvk.onrender.com/api/table/:path*'
      },
      {
        source: '/api/vertical-nav/:path*',
        destination: 'https://docplus-backend-9lvk.onrender.com/api/vertical-nav/:path*'
      },
      {
        source: '/api/auth/request-reset-password',
        destination: 'https://docplus-backend-9lvk.onrender.com/api/auth/request-reset-password'
      },
      {
        source: '/api/auth/reset-password',
        destination: 'https://docplus-backend-9lvk.onrender.com/api/auth/reset-password'
      },
      {
        source: '/apps/:path*',
        destination: 'https://docplus-backend-9lvk.onrender.com/apps/:path*'
      }
    ]
  },
  webpack: config => {
    config.resolve.alias = {
      ...config.resolve.alias,
      apexcharts: path.resolve(__dirname, './node_modules/apexcharts-clevision')
    }

    return config
  }
}
