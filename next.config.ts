import type { NextConfig } from "next";
import { INSTAGRAM_IMAGE_HOSTS } from "./src/data/instagramImageHosts";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: INSTAGRAM_IMAGE_HOSTS.map((host) => ({
      protocol: "https" as const,
      hostname: `**.${host}`,
    })),
  },
};

export default nextConfig;