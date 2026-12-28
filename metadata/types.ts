// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

export type ComponentCategory =
  | "foundations"
  | "forms"
  | "layout"
  | "data-display"
  | "overlays"
  | "charts"
  | "theme-motion";

export interface CategoryMeta {
  id: ComponentCategory;
  label: string;
  enLabel: string;
  icon: string;
  description: string;
}

export interface PropDoc {
  name: string;
  type: string;
  defaultValue?: string;
  required?: boolean;
  description: string;
}

export interface ComponentDoc {
  id: string;
  name: string;
  title: string;
  category: ComponentCategory;
  exports: readonly string[];
  tags?: readonly string[];
  summary: string;
  whenToUse: readonly string[];
  whenNotToUse: readonly string[];
  pitfalls?: readonly string[];
  props: readonly PropDoc[];
  example: string;
  aiSnippet: string;
  featured?: boolean;
}

export interface TokenDoc {
  name: string;
  tailwindClass?: string;
  group: "surface" | "ink" | "border" | "accent" | "semantic" | "shadow" | "radius";
  lightValue: string;
  darkValue: string;
  usage: string;
}

export interface SpringDoc {
  name: "tactile" | "snappy" | "smooth" | "popover" | "gentle" | "bouncy";
  stiffness: number;
  damping: number;
  mass: number;
  usage: string;
  components: readonly string[];
}

export interface AccentPresetMeta {
  id: "ember" | "cobalt" | "emerald" | "violet" | "rose" | "cyan" | "graphite";
  label: string;
  enLabel: string;
  swatchLight: string;
  swatchDark: string;
  mood: string;
}

export interface DecisionRow {
  scenario: string;
  recommended: string;
  avoid: string;
  reason: string;
}

export interface RecipeDoc {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  tags: readonly string[];
  components: readonly string[];
  summary: string;
  code: string;
  aiPrompt: string;
}

export interface AntiPatternDoc {
  id: string;
  title: string;
  bad: string;
  good: string;
  why: string;
}
