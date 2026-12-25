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
import { COMPONENTS, RECIPES } from "../../metadata";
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
      { id: "nav-home", group: "快速跳转", title: "官网概览", subtitle: "精密光感工坊 & 活体 Bento", icon: "overview", onSelect: () => onNavigate("home") },
      { id: "nav-studio", group: "快速跳转", title: "MIMI Studio（真实模拟 App）", subtitle: "完整可交互本地 AI 引擎桌面应用 + X-Ray 组件透视", icon: "sparkles", onSelect: () => onNavigate("studio") },
      { id: "nav-docs", group: "快速跳转", title: "组件文档中心", subtitle: "20 大组件族 · 实时预览 · Props API · Copy for AI", icon: "book", onSelect: () => onNavigate("components") },
      { id: "nav-ai", group: "快速跳转", title: "AI 指导中心", subtitle: "llms.txt · SKILL.md · Prompt 组装器 · 决策树", icon: "brain", onSelect: () => onNavigate("ai") },
      { id: "nav-tokens", group: "快速跳转", title: "设计令牌与物理实验室", subtitle: "7 套主题色 · 6 条弹簧曲线 · 77 枚图标", icon: "palette", onSelect: () => onNavigate("tokens") },
    ];

    const comps: PaletteItem[] = COMPONENTS.map((c) => ({
      id: `comp-${c.id}`,
      group: "组件文档",
      title: `${c.name} — ${c.title}`,
      subtitle: c.exports.slice(0, 5).join(", "),
      icon: "layers",
      onSelect: () => onNavigate("components", c.id),
    }));

    const recipes: PaletteItem[] = RECIPES.map((r) => ({
      id: `recipe-${r.id}`,
      group: "AI 配方（复制 Prompt）",
      title: r.title,
      subtitle: r.subtitle,
      icon: (r.icon as IconName) || "code",
      actionLabel: "复制 Prompt",
      onSelect: () => {
        void copyText(r.aiPrompt);
        toast.success("已复制配方 Prompt", r.title);
      },
    }));

    const themeItems: PaletteItem[] = [
      {
        id: "mode-toggle",
        group: "主题与外观",
        title: resolvedMode === "dark" ? "切换到浅色模式" : "切换到深色模式",
        icon: resolvedMode === "dark" ? "sun" : "moon",
        onSelect: () => setMode(resolvedMode === "dark" ? "light" : "dark"),
      },
      ...ACCENT_PRESETS.map((p) => ({
        id: `accent-${p.id}`,
        group: "主题与外观",
        title: `切换强调色：${p.label} (${p.id})`,
        icon: "palette" as IconName,
        onSelect: () => {
          setAccent(p.id);
          toast.info(`主题已切换为 ${p.label}`, `data-accent="${p.id}"`);
        },
      })),
    ];

    const iconItems: PaletteItem[] = query.trim()
      ? ICON_NAMES.filter((n) => n.toLowerCase().includes(query.trim().toLowerCase()))
          .slice(0, 8)
          .map((name) => ({
            id: `icon-${name}`,
            group: "语义图标（复制 JSX）",
            title: `<Icon name="${name}" />`,
            icon: name,
            actionLabel: "复制",
            onSelect: () => {
              void copyText(`<Icon name="${name}" />`);
              toast.success("已复制图标代码", `<Icon name="${name}" />`);
            },
          }))
      : [];

    const all = [...nav, ...comps, ...recipes, ...themeItems, ...iconItems];
    const q = query.trim().toLowerCase();
    if (!q) return [...nav, ...comps.slice(0, 8), ...themeItems.slice(0, 5)];
    return all.filter(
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

  const handleSelect = (item: PaletteItem) => {
    item.onSelect();
    onClose();
  };

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[6px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="全局命令面板"
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={springs.popover}
            className="glass-panel w-full max-w-[600px] overflow-hidden rounded-[20px]"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <Icon name="search" size={17} className="shrink-0 text-accent" />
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
                placeholder="搜索组件、77 枚图标、AI 配方，或切换主题色…"
                className="w-full bg-transparent text-[14px] text-ink placeholder:text-ink3 focus:outline-none"
              />
              <Kbd size="xs">ESC</Kbd>
            </div>

            <div className="code-scroll max-h-[380px] overflow-y-auto p-2">
              {items.length === 0 ? (
                <div className="py-12 text-center text-[13px] text-ink3">
                  未找到与 “{query}” 匹配的组件、图标或命令
                </div>
              ) : (
                grouped.map(([group, groupItems]) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <div className="px-2.5 pb-1 pt-2 text-[10.5px] font-semibold tracking-wider text-ink3 uppercase">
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
                            "flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-2.5 py-2 text-left transition-colors",
                            isActive
                              ? "bg-accent-soft text-ink"
                              : "text-ink2 hover:bg-well/70",
                          )}
                        >
                          <span
                            className={cx(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border",
                              isActive
                                ? "border-accent-line bg-surface text-accent"
                                : "border-line bg-well text-ink2",
                            )}
                          >
                            <Icon name={item.icon} size={14} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium text-ink">
                              {item.title}
                            </span>
                            {item.subtitle ? (
                              <span className="block truncate text-[11px] text-ink3">
                                {item.subtitle}
                              </span>
                            ) : null}
                          </span>
                          {item.actionLabel ? (
                            <span className="shrink-0 rounded-full border border-accent-line/60 bg-surface px-2 py-0.5 text-[10px] font-medium text-accent">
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
                  执行
                </span>
              </div>
              <span>midou-ui · ⌘K 命令面板</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
