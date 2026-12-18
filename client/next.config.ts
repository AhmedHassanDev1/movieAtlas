import { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// The browser talks to the API through this same-origin proxy (/api/*), so the
// auth cookies are first-party on the client's domain (no third-party cookie issues).
const API_ORIGIN = (
  process.env.API_ORIGIN ??
  (process.env.API_URL ?? "http://localhost:8000/api").replace(/\/api\/?$/, "")
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_ORIGIN}/api/:path*` }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org"
      },
      {
        protocol: "https",
        hostname: "img.youtube.com"
      },
       {
        protocol: "https",
        hostname: "res.cloudinary.com"
      }
    ]
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);