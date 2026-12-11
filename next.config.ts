import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Product photos are uploaded through server actions.
    serverActions: { bodySizeLimit: '50mb' },
  },
};

export default config;
