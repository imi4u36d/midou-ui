// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useState, type ReactNode } from "react";
import { version as pkgVersion } from "../../package.json";

import { Button, IconButton, Kbd, Tag, Toolbar, useTheme } from "../../src";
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
      <Toolbar
        sticky
        glass
        surface="canvas"
        height={52}
        maxWidth={1320}
        className="z-40"
        left={
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate("home")}
              className="!gap-2 !px-1 hover:!bg-transparent hover:opacity-80"
            >
              <span className="h-2.5 w-2.5 shrink-0 rounded-[3px] bg-accent-fill" />
              <span className="text-[14px] font-semibold tracking-tight text-ink">
                midou-ui
              </span>
              <Tag className="hidden sm:inline-flex">v{pkgVersion}</Tag>
            </Button>

            <nav aria-label="主导航" className="no-scrollbar flex items-center gap-1 overflow-x-auto">
              {NAV_ITEMS.map((item) => (
                <Button
                  key={item.id}
                  variant="ghost"
                  size="sm"
                  active={page === item.id}
                  aria-current={page === item.id ? "page" : undefined}
                  onClick={() => onNavigate(item.id)}
                  className="!h-[28px] !px-2.5 !text-[12.5px]"
                >
                  {item.label}
                </Button>
              ))}
            </nav>
          </div>
        }
        right={
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              icon="search"
              iconWeight="regular"
              aria-label="搜索组件或命令"
              onClick={() => setPaletteOpen(true)}
              className="!h-[28px] !gap-2 !border-line bg-surface !px-2.5 !text-[12px] !font-normal !text-ink3 hover:!border-line-strong hover:!bg-surface hover:!text-ink2"
            >
              <span className="hidden sm:inline">搜索…</span>
              <span className="hidden md:inline-flex">
                <Kbd keys={["⌘", "K"]} size="xs" />
              </span>
            </Button>

            <IconButton
              icon={resolvedMode === "dark" ? "sun" : "moon"}
              label={resolvedMode === "dark" ? "切换到浅色模式" : "切换到深色模式"}
              size="iconSm"
              iconWeight="regular"
              onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
            />

            <Button
              variant="ghost"
              size="iconSm"
              href="https://github.com/imi4u36d/midou-ui"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub: imi4u36d/midou-ui"
            >
              <GitHubMark size={15} />
            </Button>
          </div>
        }
      />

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
