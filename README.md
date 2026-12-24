# midou

Midou UI —— 从 [mimi](https://github.com/imi4u36d/mimi) 沉淀出来的一套 React + Tailwind v4
UI 库：通用组件、图标、设计令牌与动效，全部来自 mimi 前端日常打磨的同一套视觉语言。

- **零运行时依赖**：peer 依赖只有 `react` / `react-dom`（≥19），不绑定 i18n、路由或任何状态库。
- **自带编译好的样式**：`midou/style.css` 包含全部令牌与组件类，使用方无需再配 Tailwind。
- **暗色模式**：在 `<html>` 上切换 `.dark` 类即可；应用还可通过 `.reduce-motion` 类或系统
  `prefers-reduced-motion` 一键关掉动效。

## 安装与使用

```bash
npm install midou
```

```tsx
import "midou/style.css";
import { Button, Pill, Switch } from "midou";

function Demo() {
  const [on, setOn] = useState(true);
  return (
    <div>
      <Button variant="primary" icon="send">发送</Button>
      <Pill tone="good" dot>运行中</Pill>
      <Switch checked={on} onChange={setOn} label="流式输出" />
    </div>
  );
}
```

组件 API 与 mimi 的 `src/components/ui.tsx` 保持一致；差别只在文案：库内不内置翻译，
占位符与按钮标签通过 props 传入（`placeholder`、`label`、`copiedLabel`、`clearLabel`、
`closeLabel`），缺省为英文，调用方按自己的 i18n 覆盖。

## 组件清单

| 分组 | 组件 |
| --- | --- |
| 按钮 | `Button` `IconButton` `Spinner` `CopyButton` |
| 表单 | `Input` `SearchInput` `Textarea` `Select` `Slider` `Switch` `Checkbox` `Segmented` `Field` |
| 浮层 | `Modal` `Popover` `MenuItem` `MenuDivider` `MenuLabel` `Collapsible` `Empty` |
| 展示 | `Pill` `Tag` `Metric` `Progress` `PulseDot` `SectionHeader` `Row` `MarqueeText` `SwitcherList` |
| 图标 | `Icon`（56 枚内联 SVG，`IconName` 联合类型） |
| Hooks | `usePresence` `useClickOutside` `useOverlayEscape` |
| 工具 | `cx` `copyText` |

## 设计令牌

主题色板、中性色、动效曲线全部以 CSS 变量定义在 `:root` / `.dark`（见 `src/theme.css`），
并映射为 Tailwind 工具类（`bg-surface`、`text-ink2`、`border-line`、`bg-accent-soft` 等）。
使用方可以直接改这些变量做品牌定制，也可以在 Tailwind v4 项目里 `@source` midou 源码
自行编译工具类（`src/theme.css` 使用 `source(none)` + 显式 `@source "./"`，构建产物只含库自身用到的类）。

## 开发

```bash
npm install
npm run dev        # demo 预览页（http://127.0.0.1:5174）
npm run typecheck  # tsc --noEmit（src + demo）
npm run build      # vite 库构建 + d.ts → dist/
```

`demo/` 是组件预览页，覆盖全部组件的明暗两套主题；改组件时顺手在 demo 里补一个用例。

## 与 mimi 的关系

midou 沉淀自 mimi 前端的通用 UI 层，mimi 后续可直接切换为依赖 midou。以下 mimi 专属
组件**不在**库内（依赖应用资产、Tauri API 或页面级样式）：`AppMark`、`EngineMark`、
`engineColor`、`LocalImage`、`PanelToolbar`、`Sparkline`、`ToastHost`、输入框镜像层等。

## 许可

MIT，见 [LICENSE](LICENSE)。