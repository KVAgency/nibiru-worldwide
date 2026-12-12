import type { NextConfig } from 'next';
import fs from 'node:fs';
import path from 'node:path';

// On the build laptop only: reuse the YouTube key that already sits in ../lead-engine/.env. Never committed, never printed.
const local = path.join(process.cwd(), '..', 'lead-engine', '.env');
if (!process.env.YOUTUBE_API_KEY && !process.env.VERCEL && fs.existsSync(local)) {
  const m = fs.readFileSync(local, 'utf8').match(/^YOUTUBE_API_KEY=(.+)$/m);
  if (m) process.env.YOUTUBE_API_KEY = m[1].trim();
}

const config: NextConfig = {
  devIndicators: false,
  turbopack: { root: process.cwd() },
  serverExternalPackages: ['pg'],
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ] }];
  },
};
export default config;
