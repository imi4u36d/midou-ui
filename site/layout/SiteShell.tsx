// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";

import {
  AccentPicker,
  Icon,
  IconButton,
  Kbd,
  Tooltip,
  copyText,
  cx,
  springs,
  toast,
  useTheme,
  type IconName,
} from "../../src";
import type { RoutePage } from "../router";
import { CommandPalette } from "./CommandPalette";
import { version as pkgVersion } from "../../package.json";

const NAV_ITEMS: ReadonlyArray<{ id: RoutePage; label: string; icon: IconName }> = [
  { id: "home", label: "概览", icon: "overview" },
  { id: "studio", label: "模拟 App", icon: "sparkles" },
  { id: "components", label: "组件文档", icon: "layers" },
  { id: "ai", label: "AI 指导", icon: "brain" },
  { id: "tokens", label: "令牌与动效", icon: "palette" },
];

export function SiteShell({
  page,
  onNavigate,
  children,
}: {
  page: RoutePage;
  onNavigate: (page: RoutePage, param?: string) => void;
  children: ReactNode;
}) {
  const { resolvedMode, setMode, reducedMotion, setReducedMotion, accent } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);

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

      {/* 悬浮精密玻璃顶栏 */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
        <div className="site-nav-float mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2.5 rounded-[18px] px-3 py-2 sm:px-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex cursor-pointer items-center gap-2.5 rounded-[10px] pr-1 text-left transition-opacity hover:opacity-85"
          >
            <span className="site-brand-mark flex h-8 w-8 items-center justify-center rounded-[10px]">
              <Icon name="sparkles" size={16} weight="fill" />
            </span>
            <span className="leading-none">
              <span className="flex items-center gap-1.5 text-[14.5px] font-bold tracking-tight text-ink">
                midou-ui
                <span className="rounded-full bg-accent-soft px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-accent">
                  v{pkgVersion}
                </span>
              </span>
              <span className="mt-0.5 block text-[10.5px] text-ink3">
                AI-First Craft System
              </span>
            </span>
          </button>

          {/* 中央弹性胶囊导航 */}
          <nav
            aria-label="主导航"
            className="order-3 flex w-full items-center gap-1 overflow-x-auto rounded-[12px] bg-well/70 p-1 lg:order-2 lg:w-auto"
          >
            {NAV_ITEMS.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={cx(
                    "relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap",
                    active ? "text-ink" : "text-ink2 hover:text-ink",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="site-nav-pill"
                      transition={springs.smooth}
                      className="absolute inset-0 rounded-[9px] border border-line bg-surface shadow-[var(--shadow-control)]"
                    />
                  ) : null}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <Icon
                      name={item.icon}
                      size={13.5}
                      className={active ? "text-accent" : "text-ink3"}
                    />
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* 右侧工具坞 */}
          <div className="order-2 flex items-center gap-1.5 lg:order-3">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden h-[30px] cursor-pointer items-center gap-2 rounded-[9px] border border-line bg-well/70 px-2.5 text-[12px] text-ink2 transition-colors hover:border-line-strong hover:text-ink sm:inline-flex"
            >
              <Icon name="search" size={13} className="text-ink3" />
              <span className="hidden xl:inline">搜索 / 命令</span>
              <Kbd keys={["⌘", "K"]} size="xs" />
            </button>

            <div className="hidden h-4 w-px bg-line sm:block" />

            <div className="hidden sm:block">
              <AccentPicker size="sm" />
            </div>

            <Tooltip content={resolvedMode === "dark" ? "切到浅色" : "切到深色"} side="bottom">
              <IconButton
                icon={resolvedMode === "dark" ? "sun" : "moon"}
                label="切换明暗模式"
                size="iconMd"
                onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
              />
            </Tooltip>

            <Tooltip content={reducedMotion ? "恢复物理动效" : "减少动效"} side="bottom">
              <IconButton
                icon="waveform"
                label="切换减少动效"
                size="iconMd"
                variant={reducedMotion ? "soft" : "ghost"}
                onClick={() => setReducedMotion(!reducedMotion)}
              />
            </Tooltip>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="mx-auto w-full max-w-[1280px] px-3 pb-20 pt-6 sm:px-5">
        {children}
      </main>

      {/* 精致页脚 */}
      <footer className="border-t border-line/80 bg-surface/35 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[12px] text-ink3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-ink">midou-ui</span>
            <span>MIT License · v{pkgVersion}</span>
            <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10.5px] text-accent">
              accent: {accent}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="./llms.txt"
              target="_blank"
              rel="noreferrer"
              className="hover:text-ink transition-colors"
            >
              llms.txt
            </a>
            <a
              href="./llms-full.txt"
              target="_blank"
              rel="noreferrer"
              className="hover:text-ink transition-colors"
            >
              llms-full.txt
            </a>
            <a
              href="./registry.json"
              target="_blank"
              rel="noreferrer"
              className="hover:text-ink transition-colors"
            >
              registry.json
            </a>
            <button
              type="button"
              onClick={() => {
                void copyText("npm install midou-ui motion");
                toast.success("已复制安装命令", "npm install midou-ui motion");
              }}
              className="cursor-pointer font-mono text-ink2 hover:text-accent transition-colors"
            >
              npm i midou-ui
            </button>
          </div>
        </div>
      </footer>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
