module.exports = {
  async headers() {
    const apiOrigins = [
      'https://wait-be.indicsoft.com',
      'http://localhost:3005',
      'https://stream.indicsoft.com',
      'http://192.168.1.175:3005',
      'https://onvif.indicsoft.com',
      'https://live.indicsoft.com',
    ].join(' ');

    const imgOrigins = [
      'https://images.unsplash.com',
      'https://i.ytimg.com',
      'https://ytimg.com',
      'https://s3.ap-south-1.amazonaws.com',
      'https://*.s3.ap-south-1.amazonaws.com',
    ].join(' ');

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              `img-src 'self' data: blob: ${imgOrigins}`,
              "font-src 'self' data:",
              `connect-src 'self' ${apiOrigins}`,
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "media-src 'self' blob: https://stream.indicsoft.com https://live.indicsoft.com",
            ].join('; '),
          },
        ],
      },
    ];
  },
  compress: true,
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
};
