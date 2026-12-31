/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  async redirects() {
    const to = (source, destination) => ({ source, destination, permanent: false });
    return [
      to('/fame', '/companies?sort=highest'),
      to('/shame', '/companies?sort=lowest'),
      to('/login', '/auth/login'),
      to('/signup', '/auth/login?mode=signup'),
      to('/auth', '/auth/login'),
      to('/auth/signin', '/auth/login'),
      to('/auth/reset-password', '/auth/password'),
      to('/account/profile', '/account'),
      to('/companies/:id/reviews', '/companies/:id'),
      to('/reviews/new', '/companies'),
      to('/admin/:path+', '/admin'),
      to('/trust-safety', '/about'),
      to('/legal/disputes', '/report'),
      to('/background-check', '/records'),
      to('/financial-distress', '/records'),
      to('/rising-startups', '/companies'),
      to('/analytics', '/companies'),
    ];
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    }];
  },
};
