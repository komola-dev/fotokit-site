import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Сайт целиком статический: сборка кладёт готовые файлы в папку out, сервер не нужен
  output: "export",
  reactStrictMode: true,
};

export default nextConfig;
