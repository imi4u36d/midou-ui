// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";
import { version as pkgVersion } from "../../package.json";

import {
  AccentPicker,
  Button,
  CopyButton,
  Icon,
  SearchInput,
  cx,
  useTheme,
  type IconName,
} from "../../src";
import { CATEGORIES, COMPONENTS, type ComponentCategory } from "../../metadata";
import type { RoutePage } from "../router";

export function HomePage({ onNavigate }: { onNavigate: (page: RoutePage, param?: string) => void }) {
  const { resolvedMode, setMode } = useTheme();
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState<ComponentCategory | "all">("all");

  const catCounts = useMemo(() => {
    const map = new Map<ComponentCategory, number>();
    for (const c of COMPONENTS) {
      map.set(c.category, (map.get(c.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPONENTS.filter((c) => {
      if (activeCat !== "all" && c.category !== activeCat) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.exports.some((e) => e.toLowerCase().includes(q)) ||
        (c.tags?.some((t) => t.toLowerCase().includes(q)) ?? false)
      );
    });
  }, [query, activeCat]);

  const catLabelMap = useMemo(
    () => new Map(CATEGORIES.map((c) => [c.id, { label: c.label, icon: c.icon as IconName }])),
    [],
  );

  return (
    <div className="space-y-8">
      {/* 精简头部信息条 */}
      <section className="flex flex-col gap-5 border-b border-line pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[640px] space-y-2.5">
          <div className="flex items-center gap-2 font-mono text-[11px] text-ink3">
            <span>v{pkgVersion}</span>
            <span>·</span>
            <span>React 19 + Tailwind v4</span>
            <span>·</span>
            <span>{COMPONENTS.length} 组通用组件</span>
          </div>
          <h1 className="text-[28px] font-bold tracking-[-0.03em] text-ink sm:text-[32px]">
            简约、可组合的通用 UI 组件库
          </h1>
          <p className="text-[14px] leading-[1.6] text-ink2">
            专注高频基础与通用组件，提供完整的变体与参数配置、7 套语义主题色和统一的物理动效。
            输入中文场景（如“分段标题”“纯图标”“半选态”）即可直达对应组件。
          </p>
        </div>

        <div className="flex flex-col items-start gap-2.5 lg:items-end">
          <div className="flex items-center gap-2 rounded-[9px] border border-line bg-surface px-3 py-1.5 font-mono text-[12px] text-ink2">
            <span>
              <span className="text-accent">$</span> npm install midou-ui motion
            </span>
            <CopyButton text="npm install midou-ui motion" size="iconXs" label="复制安装命令" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AccentPicker size="sm" />
            <Button
              size="xs"
              variant="outline"
              icon={resolvedMode === "dark" ? "sun" : "moon"}
              iconWeight="regular"
              onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
            >
              {resolvedMode === "dark" ? "浅色" : "深色"}
            </Button>
          </div>
        </div>
      </section>

      {/* 检索与分类筛选栏 */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCat("all")}
              className={cx(
                "inline-flex h-[28px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] border px-2.5 text-[12px] font-medium transition-colors",
                activeCat === "all"
                  ? "border-accent-line bg-accent-soft text-accent"
                  : "border-line bg-surface text-ink2 hover:border-line-strong hover:text-ink",
              )}
            >
              全部
              <span className="num font-mono text-[10.5px] opacity-75">{COMPONENTS.length}</span>
            </button>
            {CATEGORIES.map((cat) => {
              const active = activeCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCat(cat.id)}
                  className={cx(
                    "inline-flex h-[28px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] border px-2.5 text-[12px] font-medium transition-colors",
                    active
                      ? "border-accent-line bg-accent-soft text-accent"
                      : "border-line bg-surface text-ink2 hover:border-line-strong hover:text-ink",
                  )}
                >
                  {cat.label}
                  <span className="num font-mono text-[10.5px] opacity-70">
                    {catCounts.get(cat.id) ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <SearchInput
            value={query}
            onChange={setQuery}
            size="sm"
            placeholder="搜索组件、参数或中文能力…"
            containerClassName="w-full sm:w-[250px] shrink-0"
          />
        </div>

        {/* 组件总览网格 */}
        {filtered.length === 0 ? (
          <div className="rounded-[12px] border border-dashed border-line-strong py-14 text-center text-[13px] text-ink3">
            未找到匹配的组件，试试清除筛选条件或搜索其他关键词。
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((comp) => {
              const meta = catLabelMap.get(comp.category);
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => onNavigate("components", comp.id)}
                  className="group flex h-full cursor-pointer flex-col rounded-[12px] border border-line bg-surface p-4 text-left transition-colors hover:border-accent-line"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[14px] font-semibold text-ink transition-colors group-hover:text-accent">
                          {comp.name}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[12px] text-ink3">{comp.title}</div>
                    </div>
                    <span className="shrink-0 rounded-[5px] border border-line bg-well/70 px-1.5 py-0.5 text-[10.5px] text-ink3">
                      {meta?.label ?? comp.category}
                    </span>
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-[1.55] text-ink2">
                    {comp.summary}
                  </p>

                  {comp.tags && comp.tags.length > 0 ? (
                    <div className="mt-auto flex flex-wrap gap-1 pt-3">
                      {comp.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-[5px] bg-well px-1.5 py-0.5 text-[10.5px] text-ink2"
                        >
                          {tag}
                        </span>
                      ))}
                      {comp.tags.length > 4 ? (
                        <span className="px-1 py-0.5 font-mono text-[10px] text-ink3">
                          +{comp.tags.length - 4}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 极简底部入口 */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[12px] text-ink3">
        <span>midou-ui · MIT License</span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate("components")}
            className="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-ink"
          >
            浏览完整文档 <Icon name="chevronRight" size={12} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("tokens")}
            className="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-ink"
          >
            令牌与 77 图标 <Icon name="chevronRight" size={12} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("ai")}
            className="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-ink"
          >
            AI 接入说明 <Icon name="chevronRight" size={12} />
          </button>
        </div>
      </footer>
    </div>
  );
}
