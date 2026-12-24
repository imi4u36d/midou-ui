// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

/// midou：从 mimi 沉淀的 React + Tailwind v4 UI 库。
/// 组件 API 与 mimi 的 src/components/ui.tsx 保持一致；
/// 文案（占位符、按钮标签等）通过 props 传入，库内不绑定 i18n。
import "./theme.css";

export { Icon } from "./icon";
export type { IconName } from "./icon";

export { Button, IconButton, Spinner, CopyButton } from "./components/Button";
export type { ButtonVariant, ButtonSize } from "./components/Button";

export {
  Input,
  SearchInput,
  Textarea,
  Select,
  Slider,
  Switch,
  Checkbox,
  Segmented,
  Field,
} from "./components/forms";

export {
  Modal,
  Popover,
  MenuItem,
  MenuDivider,
  MenuLabel,
  Collapsible,
  Empty,
} from "./components/overlays";

export {
  Pill,
  Tag,
  Metric,
  Progress,
  PulseDot,
  SectionHeader,
  Row,
  MarqueeText,
  SwitcherList,
} from "./components/display";
export type { Tone, SwitcherRow, SwitcherGroup } from "./components/display";

export { usePresence, useClickOutside, useOverlayEscape } from "./hooks";
export { cx, copyText } from "./utils";