import { validateProductionConfig } from './config/security.mjs';
validateProductionConfig();

const isDev = process.env.NODE_ENV !== 'production';

/** CSP conservadora: sem scripts de terceiros, sem enquadramento externo autenticado. */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob: https://*.supabase.co",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co",
  // Só os leitores incorporados de YouTube (sem cookies) e Spotify, para músicas por link.
  "frame-src https://www.youtube-nocookie.com https://open.spotify.com",
  "object-src 'none'",
  ...(isDev ? [] : ["frame-ancestors 'none'"]),
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: { bodySizeLimit: '2mb' },
    // Módulos nativos / de servidor não devem ser empacotados pelo webpack.
  },
  serverExternalPackages: ['better-sqlite3', 'pg', 'bcryptjs', 'archiver'],
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Content-Security-Policy', value: csp },
          ...(!isDev ? [
            { key: 'X-Frame-Options', value: 'DENY' },
            { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          ] : []),
        ],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store, max-age=0' }],
      },
    ];
  },
};
export default nextConfig;
