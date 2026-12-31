// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";
import { version as pkgVersion } from "../../package.json";

import {
  AccentPicker,
  Button,
  Card,
  CodeBlock,
  Empty,
  Grid,
  SearchInput,
  Tag,
  useTheme,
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
    () => new Map(CATEGORIES.map((c) => [c.id, c.label])),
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
          <CodeBlock
            compact
            prefix="$"
            code="npm install midou-ui motion"
            copyLabel="复制安装命令"
            copiedLabel="已复制"
            className="w-full sm:w-auto"
          />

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
            <Button
              size="xs"
              variant="outline"
              active={activeCat === "all"}
              badge={COMPONENTS.length}
              onClick={() => setActiveCat("all")}
              className="!h-[28px]"
            >
              全部
            </Button>
            {CATEGORIES.map((cat) => (
              <Button
                key={cat.id}
                size="xs"
                variant="outline"
                active={activeCat === cat.id}
                badge={catCounts.get(cat.id) ?? 0}
                onClick={() => setActiveCat(cat.id)}
                className="!h-[28px]"
              >
                {cat.label}
              </Button>
            ))}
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
          <Card variant="dashed" padding="md">
            <Empty
              size="sm"
              icon="search"
              title="未找到匹配的组件"
              detail="试试清除筛选条件或搜索其他关键词。"
              action={
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => {
                    setQuery("");
                    setActiveCat("all");
                  }}
                >
                  重置筛选
                </Button>
              }
            />
          </Card>
        ) : (
          <Grid cols="auto" minItemWidth={320} gap="sm">
            {filtered.map((comp) => {
              const catLabel = catLabelMap.get(comp.category) ?? comp.category;
              return (
                <Card
                  key={comp.id}
                  variant="interactive"
                  padding="sm"
                  onClick={() => onNavigate("components", comp.id)}
                  className="group flex h-full flex-col rounded-[12px] p-4 text-left hover:border-accent-line"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-semibold text-ink transition-colors group-hover:text-accent">
                        {comp.name}
                      </div>
                      <div className="mt-0.5 text-[12px] text-ink3">{comp.title}</div>
                    </div>
                    <Tag className="shrink-0 font-sans text-[10.5px] text-ink3">
                      {catLabel}
                    </Tag>
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-[1.55] text-ink2">
                    {comp.summary}
                  </p>

                  {comp.tags && comp.tags.length > 0 ? (
                    <div className="mt-auto flex flex-wrap items-center gap-1 pt-3">
                      {comp.tags.slice(0, 4).map((tag) => (
                        <Tag key={tag} className="font-sans text-[10.5px]">
                          {tag}
                        </Tag>
                      ))}
                      {comp.tags.length > 4 ? (
                        <span className="px-1 py-0.5 font-mono text-[10px] text-ink3">
                          +{comp.tags.length - 4}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </Card>
              );
            })}
          </Grid>
        )}
      </section>

      {/* 极简底部入口 */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[12px] text-ink3">
        <span>midou-ui · MIT License</span>
        <div className="flex flex-wrap items-center gap-1">
          <Button
            variant="ghost"
            size="xs"
            iconRight="chevronRight"
            onClick={() => onNavigate("components")}
          >
            浏览完整文档
          </Button>
          <Button
            variant="ghost"
            size="xs"
            iconRight="chevronRight"
            onClick={() => onNavigate("tokens")}
          >
            令牌与 78 图标
          </Button>
          <Button
            variant="ghost"
            size="xs"
            iconRight="chevronRight"
            onClick={() => onNavigate("ai")}
          >
            AI 接入说明
          </Button>
        </div>
      </footer>
    </div>
  );
}
