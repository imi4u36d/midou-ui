// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useMemo, useState } from "react";

import {
  ACCENT_PRESETS,
  CommandPalette as BaseCommandPalette,
  ICON_NAMES,
  Kbd,
  Tag,
  copyText,
  toast,
  useTheme,
  type CommandItem,
  type IconName,
} from "../../src";
import { CATEGORIES, COMPONENTS, RECIPES } from "../../metadata";
import type { RoutePage } from "../router";

export function CommandPalette({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const { setAccent, resolvedMode, setMode } = useTheme();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const nav: CommandItem[] = [
      {
        id: "nav-home",
        group: "页面",
        title: "首页 / 组件目录",
        subtitle: "按分类与场景快速检索通用组件",
        icon: "overview",
        onSelect: () => onNavigate("home"),
      },
      {
        id: "nav-docs",
        group: "页面",
        title: "组件文档",
        subtitle: `${COMPONENTS.length} 个独立组件 · 分场景交互示例`,
        icon: "book",
        onSelect: () => onNavigate("components"),
      },
      {
        id: "nav-tokens",
        group: "页面",
        title: "令牌与图标",
        subtitle: `7 套强调色 · 6 条弹簧曲线 · ${ICON_NAMES.length} 枚图标`,
        icon: "palette",
        onSelect: () => onNavigate("tokens"),
      },
      {
        id: "nav-ai",
        group: "页面",
        title: "AI 接入指南",
        subtitle: "llms.txt · SKILL.md · 选型决策树",
        icon: "code",
        onSelect: () => onNavigate("ai"),
      },
    ];

    const catIconMap = new Map(CATEGORIES.map((c) => [c.id, c.icon as IconName]));
    const comps: CommandItem[] = COMPONENTS.map((c) => ({
      id: `comp-${c.id}`,
      group: "组件",
      title: `${c.name} · ${c.title}`,
      subtitle: [c.tags?.slice(0, 4).join(" / "), c.exports.slice(0, 3).join(", ")]
        .filter(Boolean)
        .join("  —  "),
      keywords: [...(c.tags ?? []), ...c.exports, c.summary],
      icon: catIconMap.get(c.category) ?? "layers",
      onSelect: () => onNavigate("components", c.id),
    }));

    const recipes: CommandItem[] = RECIPES.map((r) => ({
      id: `recipe-${r.id}`,
      group: "通用配方（复制 Prompt）",
      title: r.title,
      subtitle: r.subtitle,
      keywords: r.components,
      icon: (r.icon as IconName) || "code",
      badge: <Tag tone="accent">复制</Tag>,
      onSelect: () => {
        void copyText(r.aiPrompt);
        toast.success("已复制配方 Prompt", r.title);
      },
    }));

    const themeItems: CommandItem[] = [
      {
        id: "mode-toggle",
        group: "外观",
        title: resolvedMode === "dark" ? "切换到浅色模式" : "切换到深色模式",
        icon: resolvedMode === "dark" ? "sun" : "moon",
        onSelect: () => setMode(resolvedMode === "dark" ? "light" : "dark"),
      },
      ...ACCENT_PRESETS.map((p) => ({
        id: `accent-${p.id}`,
        group: "外观",
        title: `强调色：${p.label} (${p.id})`,
        icon: "palette" as IconName,
        onSelect: () => {
          setAccent(p.id);
          toast.info(`已切换为 ${p.label}`, `data-accent="${p.id}"`);
        },
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) {
      return [...nav, ...comps.slice(0, 10), ...themeItems.slice(0, 4)];
    }

    const iconItems: CommandItem[] = ICON_NAMES.filter((n) =>
      n.toLowerCase().includes(q),
    )
      .slice(0, 8)
      .map((name) => ({
        id: `icon-${name}`,
        group: "图标（复制 JSX）",
        title: `<Icon name="${name}" />`,
        icon: name,
        badge: <Tag tone="accent">复制</Tag>,
        onSelect: () => {
          void copyText(`<Icon name="${name}" />`);
          toast.success("已复制图标代码", `<Icon name="${name}" />`);
        },
      }));

    return [...nav, ...comps, ...recipes, ...themeItems, ...iconItems];
  }, [query, onNavigate, resolvedMode, setMode, setAccent]);

  return (
    <BaseCommandPalette
      open={open}
      onClose={onClose}
      items={items}
      query={query}
      onQueryChange={setQuery}
      placeholder="搜索组件名、中文功能（如分段标题/纯图标）、图标或主题…"
      emptyText={query.trim() ? `未找到与 “${query.trim()}” 匹配的项` : "暂无可用命令"}
      ariaLabel="命令面板"
      footer={
        <>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Kbd size="xs">↑</Kbd>
              <Kbd size="xs">↓</Kbd>
              选择
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd size="xs">↵</Kbd>
              打开
            </span>
          </div>
          <Kbd keys={["⌘", "K"]} size="xs" />
        </>
      }
    />
  );
}
