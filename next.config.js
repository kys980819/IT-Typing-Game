/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // App Router는 Next.js 14에서 안정화되어 별도 experimental 설정이 필요 없습니다.
};

module.exports = nextConfig;
