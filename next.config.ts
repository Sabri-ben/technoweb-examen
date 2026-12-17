import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  cacheComponents: false,
  output: "standalone",
  serverExternalPackages: ["pg", "drizzle-orm"],
}

export default nextConfig
