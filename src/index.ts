// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

/// midou-ui：面向本地 AI 引擎的多主题、物理动效 React + Tailwind v4 组件库。
/// 完整保留历史所有公开 API 向下兼容；文案通过 props 传入，库内不绑定 i18n。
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
