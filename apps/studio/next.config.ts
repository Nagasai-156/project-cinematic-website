import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@cwb/scene-spec", "@cwb/frame-engine", "@cwb/webgl-overlay"],
  serverExternalPackages: ["three"],
};

export default nextConfig;
