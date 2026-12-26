import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    agentUpgrade: false,
  },
  // The live preview is framed by Grok; dev chunks must be allowed from those hosts.
  allowedDevOrigins: [
    "**.grok.com",
    "**.grok-sandbox.com",
    "**.grok.mil",
    "**.grokgsac.com",
    "**.genai.mil",
    "127.0.0.1",
  ],
};

export default nextConfig;
