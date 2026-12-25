import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * site/site.css 已经统一引入 ../src/styles/theme.css 并附带 @source "./"。
 * 在官网 dev/build 时将 src/index.ts 重复引入的 theme.css 替换为空模块，
 * 避免 vite dev 注入第二份 Tailwind 样式表覆盖 sm:/md:/lg: 响应式规则。
 */
function dedupeThemeCss(): Plugin {
  const virtualId = "\0midou-theme-css-noop";
  return {
    name: "midou-dedupe-theme-css",
    enforce: "pre",
    resolveId(source, importer) {
      if (
        source === "./styles/theme.css" &&
        importer &&
        /src[\\/]index\.ts$/.test(importer)
      ) {
        return virtualId;
      }
      return null;
    },
    load(id) {
      if (id === virtualId) return "";
      return null;
    },
  };
}

/// 官网 & 真实模拟 App 构建配置（root: site/ → dist-site/）
export default defineConfig({
  root: "site",
  base: "./",
  plugins: [dedupeThemeCss(), react(), tailwindcss()],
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
