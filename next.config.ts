import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // GitHub Pages serves the site from /<repository-name>.
  basePath: process.env.PAGES_BASE_PATH ?? "",
};

export default nextConfig;
