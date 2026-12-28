// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
  ACCENT_PRESETS,
  ICON_NAMES,
  Icon,
  Kbd,
  copyText,
  cx,
  springs,
  toast,
  useOverlayEscape,
  useTheme,
  type IconName,
} from "../../src";
import { CATEGORIES, COMPONENTS, RECIPES } from "../../metadata";
import type { RoutePage } from "../router";

interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  icon: IconName;
  actionLabel?: string;
  onSelect: () => void;
}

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
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useOverlayEscape(open, onClose, { preventDefault: true });

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const nav: PaletteItem[] = [
      { id: "nav-home", group: "页面", title: "首页 / 组件目录", subtitle: "按分类与场景快速检索通用组件", icon: "overview", onSelect: () => onNavigate("home") },
      { id: "nav-docs", group: "页面", title: "组件文档", subtitle: `${COMPONENTS.length} 个独立组件 · 分场景交互示例`, icon: "book", onSelect: () => onNavigate("components") },
      { id: "nav-tokens", group: "页面", title: "令牌与图标", subtitle: "7 套强调色 · 6 条弹簧曲线 · 77 枚图标", icon: "palette", onSelect: () => onNavigate("tokens") },
      { id: "nav-ai", group: "页面", title: "AI 接入指南", subtitle: "llms.txt · SKILL.md · 选型决策树", icon: "code", onSelect: () => onNavigate("ai") },
    ];

    const catIconMap = new Map(CATEGORIES.map((c) => [c.id, c.icon as IconName]));
    const comps: PaletteItem[] = COMPONENTS.map((c) => ({
      id: `comp-${c.id}`,
      group: "组件",
      title: `${c.name} · ${c.title}`,
      subtitle: [c.tags?.slice(0, 4).join(" / "), c.exports.slice(0, 3).join(", ")]
        .filter(Boolean)
        .join("  —  "),
      icon: catIconMap.get(c.category) ?? "layers",
      onSelect: () => onNavigate("components", c.id),
    }));

    const recipes: PaletteItem[] = RECIPES.map((r) => ({
      id: `recipe-${r.id}`,
      group: "通用配方（复制 Prompt）",
      title: r.title,
      subtitle: r.subtitle,
      icon: (r.icon as IconName) || "code",
      actionLabel: "复制",
      onSelect: () => {
        void copyText(r.aiPrompt);
        toast.success("已复制配方 Prompt", r.title);
      },
    }));

    const themeItems: PaletteItem[] = [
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
    const iconItems: PaletteItem[] = q
      ? ICON_NAMES.filter((n) => n.toLowerCase().includes(q))
          .slice(0, 8)
          .map((name) => ({
            id: `icon-${name}`,
            group: "图标（复制 JSX）",
            title: `<Icon name="${name}" />`,
            icon: name,
            actionLabel: "复制",
            onSelect: () => {
              void copyText(`<Icon name="${name}" />`);
              toast.success("已复制图标代码", `<Icon name="${name}" />`);
            },
          }))
      : [];

    if (!q) return [...nav, ...comps.slice(0, 10), ...themeItems.slice(0, 4)];
    return [...nav, ...comps, ...recipes, ...themeItems, ...iconItems].filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle?.toLowerCase().includes(q) ?? false) ||
        item.group.toLowerCase().includes(q),
    );
  }, [query, onNavigate, resolvedMode, setMode, setAccent]);

  const grouped = useMemo(() => {
    const map = new Map<string, PaletteItem[]>();
    for (const item of items) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [items]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const handleSelect = (item: PaletteItem) => {
    item.onSelect();
    onClose();
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="glass-scrim fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="命令面板"
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={springs.popover}
            className="w-full max-w-[560px] overflow-hidden rounded-[14px] border border-line-strong bg-surface"
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Icon name="search" size={15} weight="regular" className="shrink-0 text-ink3" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIdx((i) => Math.min(items.length - 1, i + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIdx((i) => Math.max(0, i - 1));
                  } else if (e.key === "Enter" && items[activeIdx]) {
                    e.preventDefault();
                    handleSelect(items[activeIdx]);
                  }
                }}
                placeholder="搜索组件名、中文功能（如分段标题/纯图标）、图标或主题…"
                className="w-full bg-transparent text-[13.5px] text-ink placeholder:text-ink3 focus:outline-none"
              />
              <Kbd size="xs">ESC</Kbd>
            </div>

            <div className="code-scroll max-h-[380px] overflow-y-auto p-1.5">
              {items.length === 0 ? (
                <div className="py-10 text-center text-[12.5px] text-ink3">
                  未找到与 “{query}” 匹配的项
                </div>
              ) : (
                grouped.map(([group, groupItems]) => (
                  <div key={group} className="mb-1.5 last:mb-0">
                    <div className="px-2.5 pb-1 pt-2 text-[10.5px] font-medium text-ink3">
                      {group}
                    </div>
                    {groupItems.map((item) => {
                      const flatIndex = items.indexOf(item);
                      const isActive = flatIndex === activeIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIdx(flatIndex)}
                          onClick={() => handleSelect(item)}
                          className={cx(
                            "flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left transition-colors",
                            isActive ? "bg-accent-soft text-ink" : "text-ink2 hover:bg-well/70",
                          )}
                        >
                          <Icon
                            name={item.icon}
                            size={14}
                            weight="regular"
                            className={isActive ? "shrink-0 text-accent" : "shrink-0 text-ink3"}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12.5px] font-medium text-ink">
                              {item.title}
                            </span>
                            {item.subtitle ? (
                              <span className="block truncate text-[11px] text-ink3">
                                {item.subtitle}
                              </span>
                            ) : null}
                          </span>
                          {item.actionLabel ? (
                            <span className="shrink-0 rounded-[5px] border border-accent-line/50 bg-surface px-1.5 py-0.5 text-[10px] font-medium text-accent">
                              {item.actionLabel}
                            </span>
                          ) : (
                            <Icon name="chevronRight" size={12} className="shrink-0 text-ink3" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[11px] text-ink3">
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
              <span>⌘K</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
