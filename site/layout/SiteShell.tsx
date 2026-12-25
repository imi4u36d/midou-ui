// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";

import {
  Icon,
  IconButton,
  Kbd,
  Tooltip,
  cx,
  springs,
  useTheme,
} from "../../src";
import type { RoutePage } from "../router";
import { CommandPalette } from "./CommandPalette";

const NAV_ITEMS: ReadonlyArray<{ id: RoutePage; label: string }> = [
  { id: "home", label: "概览" },
  { id: "studio", label: "模拟 App" },
  { id: "components", label: "组件文档" },
  { id: "ai", label: "AI 指导" },
  { id: "tokens", label: "令牌与动效" },
];

function GitHubMark({
  size = 15,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function SiteShell({
  page,
  onNavigate,
  children,
}: {
  page: RoutePage;
  onNavigate: (page: RoutePage, param?: string) => void;
  children: ReactNode;
}) {
  const { resolvedMode, setMode } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="studio-bg">
      <div className="studio-grid-pattern" aria-hidden="true" />
      <div className="studio-grain" aria-hidden="true" />

      {/* 固定驻留极简悬浮玻璃胶囊顶栏 + 右侧独立 GitHub 按钮 */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-center gap-2 px-3 pt-3">
        <div
          className={cx(
            "pointer-events-auto site-nav-float relative flex max-w-full items-center gap-1.5 overflow-hidden rounded-full px-2 py-1.5 transition-[background-color,border-color,box-shadow] duration-200",
            scrolled && "site-nav-scrolled",
          )}
        >
          <div className="craft-shimmer-line pointer-events-none absolute inset-x-8 bottom-0" aria-hidden="true" />

          {/* 精简品牌标 */}
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full pl-0.5 pr-1 text-left transition-opacity hover:opacity-85"
          >
            <span className="site-brand-mark flex h-7 w-7 items-center justify-center rounded-full">
              <Icon name="sparkles" size={14} weight="fill" />
            </span>
            <span className="hidden text-[13.5px] font-bold tracking-tight text-ink sm:inline">
              midou-ui
            </span>
          </button>

          <span className="hidden h-3.5 w-px shrink-0 bg-line sm:block" aria-hidden="true" />

          {/* 单行精简文字胶囊导航 */}
          <nav
            aria-label="主导航"
            className="no-scrollbar flex min-w-0 items-center gap-0.5 overflow-x-auto overflow-y-hidden px-0.5"
          >
            {NAV_ITEMS.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={cx(
                    "relative shrink-0 cursor-pointer rounded-full px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors sm:px-3",
                    active ? "text-ink" : "text-ink2 hover:text-ink",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="site-nav-pill"
                      transition={springs.smooth}
                      className="absolute inset-0 rounded-full border border-line bg-surface shadow-[var(--shadow-control)]"
                    />
                  ) : null}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <span className="h-3.5 w-px shrink-0 bg-line" aria-hidden="true" />

          {/* 右侧极简 2 项操作 */}
          <div className="flex shrink-0 items-center gap-1">
            <Tooltip content="搜索 / 命令 (⌘K)" side="bottom">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                aria-label="打开命令面板"
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-well/70 px-2 text-ink2 transition-colors hover:border-line-strong hover:text-ink"
              >
                <Icon name="search" size={13} className="text-ink3" />
                <span className="hidden md:inline-flex">
                  <Kbd keys={["⌘", "K"]} size="xs" />
                </span>
              </button>
            </Tooltip>

            <Tooltip content={resolvedMode === "dark" ? "切到浅色" : "切到深色"} side="bottom">
              <IconButton
                icon={resolvedMode === "dark" ? "sun" : "moon"}
                label="切换明暗模式"
                size="iconSm"
                className="rounded-full"
                onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
              />
            </Tooltip>
          </div>
        </div>

        {/* 独立同行的 GitHub 按钮（与主导航胶囊分离） */}
        <Tooltip content="GitHub · midou-ui" side="bottom">
          <a
            href="https://github.com/imi4u36d/midou-ui"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub: imi4u36d/midou-ui"
            className={cx(
              "pointer-events-auto site-nav-float flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full text-ink2 transition-[color,border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-accent-line hover:text-ink",
              scrolled && "site-nav-scrolled",
            )}
          >
            <GitHubMark size={17} />
          </a>
        </Tooltip>
      </header>

      {/* 主内容区（预留精简悬浮顶栏高度） */}
      <main className="mx-auto w-full max-w-[1280px] px-3 pb-20 pt-[76px] sm:px-5 sm:pt-[80px]">
        {children}
      </main>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
