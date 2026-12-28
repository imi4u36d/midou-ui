// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

export { Icon, ICON_NAMES } from "./icon";
export type { IconName, IconWeight } from "./icon";

export {
  MidouProvider,
  ThemeProvider,
  useTheme,
  AccentPicker,
  ACCENT_PRESETS,
} from "./theme";
export type {
  AccentTheme,
  ThemeMode,
  AccentPreset,
  MidouProviderProps,
  AccentPickerProps,
} from "./theme";

export {
  springs,
  easings,
  durations,
  useReducedMotionPreference,
} from "./motion";

export { usePresence, useClickOutside, useOverlayEscape } from "./hooks";
export {
  cx,
  copyText,
  isReducedMotion,
  focusableElements,
  isNestedInteractive,
} from "./utils";
