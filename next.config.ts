import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 75 is the default. 95 is for the portrait, so the face stays sharp.
    qualities: [75, 95],
  },
};

export default nextConfig;
