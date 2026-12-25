#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo
//
// 从 metadata/（Single Source of Truth）与 src/core/icon.tsx 自动生成全部 AI 指导产物：
//   - ai/registry.json
//   - ai/llms.txt
//   - ai/llms-full.txt
//   - ai/recipes.md
//   - ai/skills/midou-ui/SKILL.md
//   - ai/cursor-rules.mdc
// 并同步复制 llms.txt / llms-full.txt / registry.json 到 site/public/。

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  CATEGORIES,
  ACCENT_PRESET_DOCS,
  TOKEN_DOCS,
  SPRING_DOCS,
  COMPONENTS,
  DECISION_MATRIX,
  RECIPES,
  ANTI_PATTERNS,
} from "../metadata/index.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function readPkg() {
  return JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
}

function extractIconNames() {
  const src = fs.readFileSync(path.join(root, "src/core/icon.tsx"), "utf8");
  const match = src.match(/const iconMap:\s*Record<IconName,\s*ComponentType<PhosphorIconProps>>\s*=\s*\{([\s\S]*?)\};/);
  if (!match) {
    throw new Error("无法从 src/core/icon.tsx 解析 iconMap");
  }
  const names = [];
  for (const line of match[1].split("\n")) {
    const m = line.match(/^\s*([a-zA-Z0-9_]+)\s*:/);
    if (m) names.push(m[1]);
  }
  return names;
}

function writeFile(relPath, content) {
  const full = path.join(root, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content.trimEnd() + "\n", "utf8");
  return full;
}

function buildRegistry(pkg, iconNames) {
  return {
    $schema: "https://midou-ui.dev/schemas/registry-v1.json",
    name: pkg.name,
    version: pkg.version,
    description: pkg.description,
    generatedAt: new Date().toISOString().slice(0, 10),
    install: {
      command: "npm install midou-ui motion",
      stylesheetImport: 'import "midou-ui/style.css";',
      provider: "<MidouProvider defaultAccent=\"ember\" defaultMode=\"dark\">",
      toaster: "<Toaster />",
    },
    counts: {
      categories: CATEGORIES.length,
      componentDocs: COMPONENTS.length,
      exportedSymbols: COMPONENTS.reduce((acc, c) => acc + c.exports.length, 0),
      icons: iconNames.length,
      accentPresets: ACCENT_PRESET_DOCS.length,
      springs: SPRING_DOCS.length,
      recipes: RECIPES.length,
    },
    categories: CATEGORIES,
    accentPresets: ACCENT_PRESET_DOCS,
    tokens: TOKEN_DOCS,
    springs: SPRING_DOCS,
    icons: iconNames,
    decisionMatrix: DECISION_MATRIX,
    antiPatterns: ANTI_PATTERNS,
    recipes: RECIPES,
    components: COMPONENTS,
  };
}

function buildLlmsTxt(pkg, iconNames) {
  const exportTotal = COMPONENTS.reduce((acc, c) => acc + c.exports.length, 0);
  const compLines = COMPONENTS.map(
    (c) => `- **${c.name}** (\`${c.exports.join("`, `")}\`): ${c.summary}`,
  ).join("\n");

  const recipeLines = RECIPES.map(
    (r) => `- **${r.title}** (${r.id}): ${r.subtitle} — 核心组件：${r.components.map((x) => `\`${x}\``).join("、")}`,
  ).join("\n");

  return `# ${pkg.name} (v${pkg.version})

> ${pkg.description}

这是一个专为 **AI 编码助手零幻觉使用** 而设计的 React 19 + Tailwind v4 组件库。自带完整编译样式表、7 套 WCAG 校准主题色、6 条统一物理弹簧曲线与 ${iconNames.length} 枚 Phosphor 双色语义图标。

## 快速开始铁律（必须遵守）

1. 安装依赖：\`npm install midou-ui motion\`
2. 入口文件必须引入样式：\`import "midou-ui/style.css";\`
3. 根组件必须包裹：\`<MidouProvider defaultAccent="ember" defaultMode="dark"> ... <Toaster /> </MidouProvider>\`
4. 包名是 \`midou-ui\`（不是 \`midou\`），所有颜色必须使用语义 Token（如 \`bg-canvas\`、\`bg-surface\`、\`bg-well\`、\`text-ink\`、\`text-ink2\`、\`border-line\`、\`bg-accent-fill\`、\`text-accent\`）。
5. 图标仅允许使用内置 ${iconNames.length} 个 \`IconName\` 之一（见 \`llms-full.txt\` 或 \`registry.json\`）。

## AI 上下文资源

- [完整单文件知识库 (llms-full.txt)](./llms-full.txt): 包含全部 ${exportTotal} 个导出符号、Props API、选型决策树、77 枚图标、5 套页面配方与反模式清单。
- [机器可读元数据 (registry.json)](./registry.json): 适合 RAG、MCP 工具与脚本检索。
- [页面组合配方 (recipes.md)](./recipes.md): 典型 AI 工作台、仪表盘、设置页与菜单栏托盘完整 TSX 示例。
- [Agent Skill (SKILL.md)](./skills/midou-ui/SKILL.md): 可直接放入下游项目的 Antigravity / Claude Code / Codex Skill。

## 组件族总览（${COMPONENTS.length} 族 / ${exportTotal} 符号）

${compLines}

## 典型页面配方

${recipeLines}`;
}

function buildLlmsFullTxt(pkg, iconNames) {
  const tokensMd = TOKEN_DOCS.map(
    (t) => `| \`${t.name}\` | ${t.tailwindClass ? `\`${t.tailwindClass}\`` : "—"} | \`${t.lightValue}\` | \`${t.darkValue}\` | ${t.usage} |`,
  ).join("\n");

  const springsMd = SPRING_DOCS.map(
    (s) => `| \`springs.${s.name}\` | ${s.stiffness} / ${s.damping} / ${s.mass} | ${s.usage} | ${s.components.join(", ")} |`,
  ).join("\n");

  const decisionMd = DECISION_MATRIX.map(
    (d) => `| ${d.scenario} | \`${d.recommended}\` | ${d.avoid} | ${d.reason} |`,
  ).join("\n");

  const compsMd = COMPONENTS.map((c) => {
    const propsMd = c.props
      .map(
        (p) =>
          `  - \`${p.name}\` (\`${p.type}\`${p.required ? ", required" : ""}${p.defaultValue ? `, default: \`${p.defaultValue}\`` : ""}): ${p.description}`,
      )
      .join("\n");
    const pitfallsMd = c.pitfalls?.length
      ? `\n- **注意事项**：${c.pitfalls.join("；")}`
      : "";
    return `### ${c.name} — ${c.title}
- **分类**：\`${c.category}\`
- **导出符号**：${c.exports.map((e) => `\`${e}\``).join(", ")}
- **简介**：${c.summary}
- **适用场景**：${c.whenToUse.join("；")}
- **不适用场景**：${c.whenNotToUse.join("；")}${pitfallsMd}
- **核心 Props**：
${propsMd}

\`\`\`tsx
${c.example}
\`\`\``;
  }).join("\n\n---\n\n");

  const recipesMd = RECIPES.map(
    (r) => `### ${r.title}
${r.subtitle}

- **推荐组件**：${r.components.map((x) => `\`${x}\``).join(", ")}
- **说明**：${r.summary}

\`\`\`tsx
${r.code}
\`\`\``,
  ).join("\n\n");

  const antiMd = ANTI_PATTERNS.map(
    (a) => `### ✕ ${a.title}
- **错误写法**：\`${a.bad.replace(/\n/g, " ")}\`
- **正确写法**：\`${a.good.replace(/\n/g, " ")}\`
- **原因**：${a.why}`,
  ).join("\n\n");

  return `# ${pkg.name} v${pkg.version} — Complete AI Reference (llms-full.txt)

> ${pkg.description}
> 生成日期：${new Date().toISOString().slice(0, 10)}

## 1. 安装与根部启动（铁律）

\`\`\`bash
npm install midou-ui motion
\`\`\`

\`\`\`tsx
import "midou-ui/style.css";
import { MidouProvider, Toaster } from "midou-ui";

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <MidouProvider defaultAccent="ember" defaultMode="dark">
      {children}
      <Toaster />
    </MidouProvider>
  );
}
\`\`\`

- 包名固定为 \`midou-ui\`，样式路径固定为 \`midou-ui/style.css\`。
- 7 套预设强调色（\`AccentTheme\`）：${ACCENT_PRESET_DOCS.map((a) => `\`${a.id}\`（${a.label}）`).join("、")}。
- 局部容器可直接挂 \`data-accent="cobalt"\` 或覆盖 \`--accent\` / \`--accent-fill\` CSS 变量。

## 2. 语义设计令牌（Tokens）

| CSS 变量 | Tailwind 类 | Light | Dark | 用途 |
| --- | --- | --- | --- | --- |
${tokensMd}

## 3. 物理弹簧预设（springs）

| 常量 | stiffness / damping / mass | 适用场景 | 代表组件 |
| --- | --- | --- | --- |
${springsMd}

## 4. 全部 ${iconNames.length} 枚合法图标（IconName）

严禁使用未列在此处的名称：

\`${iconNames.join("`, `")}\`

## 5. 组件选型决策树

| 场景 | 推荐组件组合 | 避免做法 | 理由 |
| --- | --- | --- | --- |
${decisionMd}

## 6. 全量组件文档与 Props API

${compsMd}

## 7. 标准页面组合配方（Recipes）

${recipesMd}

## 8. AI 严禁反模式（Anti-Patterns）

${antiMd}`;
}

function buildRecipesMd(pkg) {
  return `# ${pkg.name} — Canonical Page Recipes

> 面向 AI 编码助手的 5 套高质量标准页面组合配方，开箱即用。

${RECIPES.map(
  (r) => `## ${r.title}

> ${r.subtitle}

- **标签**：${r.tags.map((t) => `\`${t}\``).join(" ")}
- **核心组件**：${r.components.map((c) => `\`${c}\``).join(", ")}
- **设计说明**：${r.summary}

**推荐 Prompt：**
> ${r.aiPrompt}

\`\`\`tsx
${r.code}
\`\`\``,
).join("\n\n---\n\n")}`;
}

function buildSkillMd(pkg, iconNames) {
  const decisionList = DECISION_MATRIX.map(
    (d) => `- **${d.scenario}** → 使用 \`${d.recommended}\`（避免：${d.avoid}）`,
  ).join("\n");

  const antiList = ANTI_PATTERNS.map(
    (a) => `- **${a.title}**：用 \`${a.good.replace(/\n/g, " ")}\`，不要用 \`${a.bad.replace(/\n/g, " ")}\``,
  ).join("\n");

  return `---
name: midou-ui
description: Use midou-ui (v${pkg.version}) correctly to build multi-theme, physics-animated React 19 + Tailwind v4 interfaces, local AI workspaces, telemetry dashboards, macOS settings pages, and MenuBar tray popovers without inventing props, colors, or icon names.
---

# midou-ui Skill

当用户项目中安装了 \`midou-ui\` 或要求使用 Midou UI 构建界面时，严格遵守以下规则。

## 必须执行的启动步骤

1. 确认已引入样式表：\`import "midou-ui/style.css";\`
2. 确认根组件已包裹 \`<MidouProvider defaultAccent="ember" defaultMode="dark">\` 并渲染一次 \`<Toaster />\`
3. 仅从 \`"midou-ui"\` 导入组件与类型（包名不是 \`midou\`）

## 颜色与样式铁律

- **严禁硬编码色值**（如 \`bg-white\`, \`text-gray-900\`, \`#333\`）。
- 仅使用语义类：
  - 表面：\`bg-canvas\` / \`bg-surface\` / \`bg-raised\` / \`bg-well\`
  - 文字：\`text-ink\` / \`text-ink2\` / \`text-ink3\`
  - 边框：\`border-line\` / \`border-line-strong\`
  - 强调：\`bg-accent-fill\` / \`bg-accent-soft\` / \`text-accent\` / \`border-accent-line\` / \`ring-accent-ring\` / \`text-on-accent\`
  - 状态：\`text-good\` / \`text-warn\` / \`text-bad\` / \`text-info\`

## 视觉一致性与防风格割裂

- **同一操作栏/工具栏严禁混用多种按钮材质**：不要将重灰底带投影按钮、无底裸 \`<button>\` 图标、白底描边空壳胶囊、高饱和彩色描边药丸混排在同一行。
- **Ghost-first + 克制着墨**：辅助控件默认透明无边框、Hover 显轻底；多激活项共存时采用无硬描边的极淡语义底 + 图标着色 + 清晰正文，仅主操作锚点（如 \`SendButton\`）保留强实色对比。
- **尺寸、圆角与图标字重统一**：同组控件严格对齐高度与同心圆角（如 \`Composer\` 工具栏统一 \`sm=28px rounded-[8px]\`、\`md=30px rounded-[9px]\`），小图标常态统一 \`weight="regular"\`。
- **优先组合同族原子组件**：在 \`Composer\` 内使用 \`AttachButton\` / \`PermissionPicker\` / \`ComposerAction\` / \`ComposerToggle\` / \`VoiceButton\` / \`ModelTrigger\` / \`ReasoningPicker\` / \`SendButton\`，不要散拼跨体系按钮或裸 \`<button>\`。

## 选型决策树

${decisionList}

## 合法图标清单（共 ${iconNames.length} 枚）

\`${iconNames.join("`, `")}\`

## 严禁反模式

${antiList}

## 深入查阅

- 完整 Props 与示例：读取 \`node_modules/midou-ui/ai/llms-full.txt\`
- 机器可读元数据：读取 \`node_modules/midou-ui/ai/registry.json\`
- 页面配方：读取 \`node_modules/midou-ui/ai/recipes.md\``;
}

function buildCursorRules(pkg, iconNames) {
  return `---
description: midou-ui React + Tailwind v4 component library conventions for zero-hallucination UI generation
globs: **/*.{ts,tsx,css}
alwaysApply: false
---

# midou-ui (v${pkg.version}) Rules

- Package name is \`midou-ui\`. Always import stylesheet once at entry: \`import "midou-ui/style.css";\`
- Always wrap app root with \`<MidouProvider defaultAccent="ember" defaultMode="dark">\` and include \`<Toaster />\`.
- Use ONLY semantic color tokens (\`bg-canvas\`, \`bg-surface\`, \`bg-raised\`, \`bg-well\`, \`text-ink\`, \`text-ink2\`, \`text-ink3\`, \`border-line\`, \`border-line-strong\`, \`bg-accent-fill\`, \`bg-accent-soft\`, \`text-accent\`, \`text-good\`, \`text-warn\`, \`text-bad\`, \`text-info\`). Never hardcode \`bg-white\`, \`text-black\`, or \`gray-*\`.
- Prefer built-in components:
  - Desktop shell: \`AppShell\`, \`SidebarNav\`, \`Toolbar\`, \`SplitPane\`
  - AI chat input: \`Composer\`, \`ModelTrigger\`, \`ReasoningPicker\`, \`AttachButton\`, \`PermissionPicker\`, \`ComposerAction\`, \`ComposerToggle\`, \`VoiceButton\`, \`SendButton\`, \`AttachmentChip\`
  - Settings: \`SettingsGroup\`, \`Row\`, \`Switch\`, \`Select\`, \`Slider\`, \`AccentPicker\`
  - MenuBar tray: \`MenuBarPanel\`, \`TrayHeader\`, \`TrayActionGrid\`, \`TrayTrendCard\`, \`TrayMetricTile\`, \`TraySessionList\`
  - Charts (zero extra chart libs): \`AreaChart\`, \`BarChart\`, \`DonutChart\`, \`RadialGauge\`, \`MiniRing\`, \`HeatmapChart\`
  - Motion: \`Reveal\`, \`StaggerList\`, \`SpotlightCard\`, \`GlowFrame\`, \`AnimatedNumber\`, \`Magnetic\`, \`StreamingText\`, \`springs.*\`
  - Overlays: \`Modal\`, \`Drawer\`, \`Popover\`, \`Tooltip\`, \`Collapsible\`, \`toast.*\`
- Never mix raw \`<button>\`, heavy bordered pills, and ghost icons in the same toolbar/Composer row; use matching family primitives for consistent height, concentric radius, icon weight, and restrained active tint.
- Valid \`IconName\` values (${iconNames.length}): ${iconNames.join(", ")}. Never invent icon names.
- Full API reference: \`node_modules/midou-ui/ai/llms-full.txt\` and \`node_modules/midou-ui/ai/registry.json\`.`;
}

function main() {
  const pkg = readPkg();
  const iconNames = extractIconNames();
  const registry = buildRegistry(pkg, iconNames);
  const registryJson = JSON.stringify(registry, null, 2);
  const llmsTxt = buildLlmsTxt(pkg, iconNames);
  const llmsFullTxt = buildLlmsFullTxt(pkg, iconNames);
  const recipesMd = buildRecipesMd(pkg);
  const skillMd = buildSkillMd(pkg, iconNames);
  const cursorRules = buildCursorRules(pkg, iconNames);

  writeFile("ai/registry.json", registryJson);
  writeFile("ai/llms.txt", llmsTxt);
  writeFile("ai/llms-full.txt", llmsFullTxt);
  writeFile("ai/recipes.md", recipesMd);
  writeFile("ai/skills/midou-ui/SKILL.md", skillMd);
  writeFile("ai/cursor-rules.mdc", cursorRules);

  // 同步复制到官网 public 目录，供线上 /llms.txt /llms-full.txt /registry.json 直接访问
  writeFile("site/public/registry.json", registryJson);
  writeFile("site/public/llms.txt", llmsTxt);
  writeFile("site/public/llms-full.txt", llmsFullTxt);

  console.log(
    `[gen:ai] Generated AI docs for ${pkg.name} v${pkg.version}: ${COMPONENTS.length} families, ${registry.counts.exportedSymbols} exports, ${iconNames.length} icons, ${RECIPES.length} recipes.`,
  );
}

main();
