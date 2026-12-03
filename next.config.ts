import type { NextConfig } from 'next';
const config: NextConfig = {
  async redirects() {
    return [{ source: '/:page.html', destination: '/:page', permanent: true }];
  },
};
export default config;
