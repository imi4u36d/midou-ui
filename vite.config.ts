import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/// 库构建：ESM 打包 + 抽取 CSS（dist/midou-ui.js / dist/midou-ui.css）。
/// demo 页只用于开发预览：`npm run dev`（vite 以 demo/ 为 root）。
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: "safari15",
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "midou-ui.js",
    },
    rollupOptions: {
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "motion",
        "motion/react",
        "@phosphor-icons/react",
      ],
    },
  },
});