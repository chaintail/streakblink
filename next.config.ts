import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      // Actions spec: clients may look for the routing manifest at either
      // the root or /.well-known/ — serve both from the same route.
      {
        source: "/.well-known/actions.json",
        destination: "/actions.json",
      },
    ];
  },
};

export default nextConfig;
