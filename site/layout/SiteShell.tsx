// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useState, type ReactNode } from "react";
import { version as pkgVersion } from "../../package.json";

import { Icon, IconButton, Kbd, cx, useTheme } from "../../src";
import type { RoutePage } from "../router";
import { CommandPalette } from "./CommandPalette";

const NAV_ITEMS: ReadonlyArray<{ id: RoutePage; label: string }> = [
  { id: "home", label: "首页" },
  { id: "components", label: "组件" },
  { id: "tokens", label: "令牌与图标" },
  { id: "ai", label: "AI 接入" },
];

function GitHubMark({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-40 h-[52px] border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* 左：品牌 + 版本 + 导航 */}
          <div className="flex min-w-0 items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="flex shrink-0 cursor-pointer items-center gap-2 text-left transition-opacity hover:opacity-80"
            >
              <span className="h-2.5 w-2.5 rounded-[3px] bg-accent-fill" />
              <span className="text-[14px] font-semibold tracking-tight text-ink">
                midou-ui
              </span>
              <span className="hidden rounded-[5px] border border-line bg-well px-1.5 py-px font-mono text-[10px] text-ink3 sm:inline">
                v{pkgVersion}
              </span>
            </button>

            <nav aria-label="主导航" className="no-scrollbar flex items-center gap-1 overflow-x-auto">
              {NAV_ITEMS.map((item) => {
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={cx(
                      "h-[28px] shrink-0 cursor-pointer rounded-[7px] px-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors",
                      active
                        ? "bg-well text-ink"
                        : "text-ink2 hover:bg-well/60 hover:text-ink",
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* 右：搜索 + 明暗切换 + GitHub */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="搜索组件或命令"
              className="inline-flex h-[28px] cursor-pointer items-center gap-2 rounded-[7px] border border-line bg-surface px-2.5 text-[12px] text-ink3 transition-colors hover:border-line-strong hover:text-ink2"
            >
              <Icon name="search" size={12.5} weight="regular" />
              <span className="hidden sm:inline">搜索…</span>
              <span className="hidden md:inline-flex">
                <Kbd keys={["⌘", "K"]} size="xs" />
              </span>
            </button>

            <IconButton
              icon={resolvedMode === "dark" ? "sun" : "moon"}
              label={resolvedMode === "dark" ? "切换到浅色模式" : "切换到深色模式"}
              size="iconSm"
              iconWeight="regular"
              onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
            />

            <a
              href="https://github.com/imi4u36d/midou-ui"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub: imi4u36d/midou-ui"
              className="inline-flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[7px] text-ink2 transition-colors hover:bg-well/70 hover:text-ink"
            >
              <GitHubMark size={15} />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6">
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
