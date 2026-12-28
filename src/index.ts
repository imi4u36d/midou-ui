// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

/// midou-ui：面向本地 AI 引擎的多主题、物理动效 React + Tailwind v4 组件库。
/// 公开 API 默认向下兼容；破坏性移除须经维护者批准、升版本并明示下游迁移路径；文案通过 props 传入，库内不绑定 i18n。
import "./styles/theme.css";

export {
  Icon,
  ICON_NAMES,
  MidouProvider,
  ThemeProvider,
  useTheme,
  AccentPicker,
  ACCENT_PRESETS,
  springs,
  easings,
  durations,
  useReducedMotionPreference,
  usePresence,
  useClickOutside,
  useOverlayEscape,
  cx,
  copyText,
} from "./core";

export type {
  IconName,
  IconWeight,
  AccentTheme,
  ThemeMode,
  AccentPreset,
  MidouProviderProps,
  AccentPickerProps,
} from "./core";

export * from "./components";
