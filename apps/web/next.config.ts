import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Workspace packages ship raw TypeScript; Next compiles them in-place so the
  // web app and the Remotion project consume identical source.
  transpilePackages: ['@course/diagram-kit', '@course/content-schema', '@course/content'],
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
  // MDX bodies are read from packages/content at request time in dev and at
  // build time in production; both need the content tree traced into the output.
  outputFileTracingIncludes: {
    '/learn/[slug]': ['../../packages/content/**/*'],
    '/': ['../../packages/content/**/*'],
  },
};

export default nextConfig;
