import type { NextConfig } from "next";
import { INSTAGRAM_IMAGE_HOSTS } from "./src/data/instagramImageHosts";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: INSTAGRAM_IMAGE_HOSTS.flatMap((host) => [host, `**.${host}`]).map((hostname) => ({
      protocol: "https" as const,
      hostname,
    }))
  },
};

export default nextConfig;