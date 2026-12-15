import type { NextConfig } from "next";

// The CMS is fully client-side until the AWS Amplify backend exists, so it
// exports as static files. It runs on Vercel, Amplify Hosting or any static host.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
  // Set NEXT_PUBLIC_BASE_PATH=/cms to serve the CMS under a sub-path (see ../scripts/vercel-build.sh).
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
};

export default config;
