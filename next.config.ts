import type { NextConfig } from "next"
import { site } from "./config/site"
const url = process.env.SUPABASE_URL
const config: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: url ? [new URL("/storage/v1/object/public/" + site.bucket + "/**", url)] : [],
    qualities: [75, 85],
  },
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ]
  },
}
export default config
