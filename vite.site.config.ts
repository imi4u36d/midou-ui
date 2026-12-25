import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/// 官网 & 真实模拟 App 构建配置（root: site/ → dist-site/）
export default defineConfig({
  root: "site",
  base: "./",
  plugins: [react(), tailwindcss()],
  server: {
    host: "127.0.0.1",
    port: 5174,
    strictPort: true,
  },
  build: {
    target: "safari15",
    outDir: "../dist-site",
    emptyOutDir: true,
  },
});
