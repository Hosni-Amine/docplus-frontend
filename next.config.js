/* eslint-disable */
const path = require('path')

/** @type {import('next').NextConfig} */

// Remove this if you're not using Fullcalendar features

module.exports = {
  trailingSlash: true,
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/',
        // TODO: redirect to MAIN DASHBOARD PAGE
        destination: '/apps/demandes/list',
        permanent: false
      }
    ]
  },
  async rewrites() {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL

    return [
      {
        source: '/api/auth/:path*',
        destination: `${backendUrl}/api/auth/:path*`
      },
      {
        source: '/api/user/:path*',
        destination: `${backendUrl}/api/user/:path*`
      },
      {
        source: '/api/table/:path*',
        destination: `${backendUrl}/api/table/:path*`
      },
      {
        source: '/api/vertical-nav/:path*',
        destination: `${backendUrl}/api/vertical-nav/:path*`
      },
      {
        source: '/api/auth/request-reset-password',
        destination: `${backendUrl}/api/auth/request-reset-password`
      },
      {
        source: '/api/auth/reset-password',
        destination: `${backendUrl}/api/auth/reset-password`
      },
      {
        source: '/apps/:path*',
        destination: `${backendUrl}/apps/:path*`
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
