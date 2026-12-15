import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // false: /merch is built as merch.html, so GitHub Pages serves both /merch and /merch.html.
  trailingSlash: false,
  images: { unoptimized: true },
  reactStrictMode: true,
  // next dev would write its own agent instructions into AGENTS.md; our AGENTS.md describes the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
