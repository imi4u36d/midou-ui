// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";

import {
  AccentPicker,
  Breadcrumb,
  Button,
  Card,
  CardHeader,
  CodeBlock,
  Grid,
  Icon,
  ScrollArea,
  SearchInput,
  SidebarNav,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tag,
  copyText,
  toast,
  type AccentTheme,
  type SidebarNavGroup,
} from "../../src";
import { CATEGORIES, COMPONENTS, type ComponentDoc } from "../../metadata";
import { renderComponentDemo } from "../demos";
import type { RoutePage } from "../router";

function buildComponentAiMarkdown(c: ComponentDoc): string {
  const props = c.props
    .map(
      (p) =>
        `- \`${p.name}\` (${p.type}${p.required ? ", required" : ""}${p.defaultValue ? `, default: ${p.defaultValue}` : ""}): ${p.description}`,
    )
    .join("\n");
  return `# midou-ui · ${c.name} (${c.title})

> ${c.summary}

## 导入
\`\`\`tsx
import { ${c.exports.join(", ")} } from "midou-ui";
\`\`\`

## 核心 Props
${props}

## 最小示例
\`\`\`tsx
${c.example}
\`\`\``;
}

export function ComponentsPage({
  selectedId,
  onNavigate,
}: {
  selectedId?: string;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [stageAccent, setStageAccent] = useState<AccentTheme | "global">("global");

  const activeIndex = useMemo(() => {
    if (!selectedId) return -1;
    return COMPONENTS.findIndex((c) => c.id === selectedId);
  }, [selectedId]);

  const active = activeIndex >= 0 ? COMPONENTS[activeIndex] : null;
  const prevComp = activeIndex > 0 ? COMPONENTS[activeIndex - 1] : null;
  const nextComp =
    activeIndex >= 0 && activeIndex < COMPONENTS.length - 1
      ? COMPONENTS[activeIndex + 1]
      : null;

  const groupedNav = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.map((cat) => {
      const items = COMPONENTS.filter((c) => c.category === cat.id).filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.exports.some((e) => e.toLowerCase().includes(q)) ||
          (c.tags?.some((t) => t.toLowerCase().includes(q)) ?? false)
        );
      });
      return { cat, items };
    }).filter((g) => g.items.length > 0);
  }, [query]);

  const sidebarGroups = useMemo<SidebarNavGroup[]>(() => {
    const overview: SidebarNavGroup = {
      key: "overview",
      items: [
        {
          key: "__overview__",
          label: "全部组件总览",
          icon: "overview",
          badge: COMPONENTS.length,
        },
      ],
    };
    const catGroups: SidebarNavGroup[] = groupedNav.map(({ cat, items }) => ({
      key: cat.id,
      title: cat.label,
      items: items.map((item) => ({
        key: item.id,
        label: item.name,
        meta: item.title,
      })),
    }));
    return [overview, ...catGroups];
  }, [groupedNav]);

  const categoryMeta = active ? CATEGORIES.find((cat) => cat.id === active.category) : null;
  const importLine = active ? `import { ${active.exports.join(", ")} } from "midou-ui";` : "";
  const demoNode = active ? renderComponentDemo(active.id) : null;

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      {/* 左侧精简目录 */}
      <aside className="w-full shrink-0 md:sticky md:top-[76px] md:w-[244px]">
        <div className="flex flex-col gap-2.5">
          <SearchInput
            value={query}
            onChange={setQuery}
            size="sm"
            placeholder="过滤组件或中文场景…"
          />

          <ScrollArea
            fade
            size="sm"
            viewportClassName="max-h-[260px] pr-1 md:max-h-[calc(100vh-146px)]"
          >
            <SidebarNav
              variant="transparent"
              compact
              value={active?.id ?? "__overview__"}
              onChange={(key) =>
                onNavigate("components", key === "__overview__" ? undefined : key)
              }
              groups={sidebarGroups}
              className="h-auto"
            />
          </ScrollArea>
        </div>
      </aside>

      {/* 右侧主区 */}
      <div className="min-w-0 flex-1">
        {!active ? (
          /* 分类总览索引视图 */
          <div className="space-y-8">
            <div className="border-b border-line pb-4">
              <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink">
                组件总览
              </h1>
              <p className="mt-1 text-[13.5px] text-ink2">
                共 {CATEGORIES.length} 大通用分类、{COMPONENTS.length} 组独立组件文档。点击任意卡片进入多场景演示与参数表。
              </p>
            </div>

            {groupedNav.map(({ cat, items }) => (
              <section key={cat.id} className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-[15px] font-semibold text-ink">{cat.label}</h2>
                    <span className="font-mono text-[11px] text-ink3">{cat.enLabel}</span>
                  </div>
                  <span className="text-[12px] text-ink3">{cat.description}</span>
                </div>
                <Grid cols="auto" minItemWidth={270} gap="sm">
                  {items.map((item) => (
                    <Card
                      key={item.id}
                      variant="interactive"
                      padding="sm"
                      onClick={() => onNavigate("components", item.id)}
                      className="group flex h-full flex-col rounded-[10px] text-left hover:border-accent-line"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[13.5px] font-semibold text-ink group-hover:text-accent">
                          {item.name}
                        </span>
                        <span className="shrink-0 text-[11px] text-ink3">{item.title}</span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-[12px] leading-[1.5] text-ink2">
                        {item.summary}
                      </p>
                      {item.tags && item.tags.length > 0 ? (
                        <div className="mt-auto flex flex-wrap gap-1 pt-2.5">
                          {item.tags.slice(0, 3).map((tag) => (
                            <Tag key={tag} className="font-sans text-[10px]">
                              {tag}
                            </Tag>
                          ))}
                        </div>
                      ) : null}
                    </Card>
                  ))}
                </Grid>
              </section>
            ))}
          </div>
        ) : (
          /* 单组件详情工作台 */
          <article className="max-w-[960px] space-y-6">
            {/* 头部信息 */}
            <div className="space-y-4 border-b border-line pb-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Breadcrumb
                  size="sm"
                  items={[
                    { label: "组件", onClick: () => onNavigate("components") },
                    { label: categoryMeta?.label ?? active.category },
                  ]}
                />

                <div className="flex flex-wrap items-center gap-2">
                  {/* 局部主题色预览 */}
                  <div className="flex items-center gap-1 rounded-full border border-line bg-surface py-0.5 pl-1 pr-1.5">
                    <Button
                      size="xs"
                      variant="ghost"
                      active={stageAccent === "global"}
                      onClick={() => setStageAccent("global")}
                      className="!h-[22px] !rounded-full !px-2 !text-[10.5px]"
                    >
                      全局
                    </Button>
                    <AccentPicker
                      size="sm"
                      value={stageAccent === "global" ? null : stageAccent}
                      onChange={(next) => setStageAccent(next)}
                      label="局部预览主题色"
                    />
                  </div>

                  <Button
                    size="xs"
                    variant="outline"
                    icon="copy"
                    iconWeight="regular"
                    onClick={() => {
                      void copyText(buildComponentAiMarkdown(active));
                      toast.success("已复制 AI 上下文", active.name);
                    }}
                  >
                    复制给 AI
                  </Button>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink sm:text-[28px]">
                    {active.name}
                  </h1>
                  <span className="text-[15px] text-ink3">{active.title}</span>
                </div>
                <p className="mt-2 max-w-[700px] text-[13.5px] leading-[1.6] text-ink2">
                  {active.summary}
                </p>
              </div>

              {/* 导出符号与 import 行 */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {active.exports.map((sym) => (
                    <Tag
                      key={sym}
                      tone="neutral"
                      onClick={() => {
                        const s = `import { ${sym} } from "midou-ui";`;
                        void copyText(s);
                        toast.success("已复制导入", s);
                      }}
                      className="bg-surface"
                    >
                      {sym}
                    </Tag>
                  ))}
                  {active.tags?.map((t) => (
                    <Tag key={t} tone="neutral" className="font-sans">
                      {t}
                    </Tag>
                  ))}
                </div>

                <CodeBlock
                  compact
                  code={importLine}
                  copyLabel="复制导入语句"
                  copiedLabel="已复制"
                />
              </div>
            </div>

            {/* 分场景实时示例区 */}
            {demoNode ? (
              <div data-accent={stageAccent === "global" ? undefined : stageAccent}>
                {demoNode}
              </div>
            ) : null}

            {/* Props API 表 */}
            <Card padding="none" className="overflow-hidden">
              <CardHeader
                title="Props API"
                className="bg-well/40 px-4 py-2.5"
                actions={<Tag>{active.props.length} 项</Tag>}
              />
              <Table bordered={false}>
                <TableHeader>
                  <TableRow>
                    <TableHead>Prop</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>默认值</TableHead>
                    <TableHead>说明</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {active.props.map((p) => (
                    <TableRow key={p.name}>
                      <TableCell mono className="max-w-[180px] break-words text-[12px] font-semibold text-ink">
                        {p.name}
                        {p.required ? <span className="ml-0.5 text-bad">*</span> : null}
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <Tag tone="accent" className="!h-auto whitespace-normal break-words py-0.5 leading-snug">
                          {p.type}
                        </Tag>
                      </TableCell>
                      <TableCell mono nowrap muted className="text-[11.5px]">
                        {p.defaultValue ?? "—"}
                      </TableCell>
                      <TableCell className="min-w-[200px] leading-relaxed">{p.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            {/* 适用 / 避免 */}
            <Grid cols="auto" minItemWidth={280} gap="md">
              <Card padding="sm">
                <h3 className="text-[12.5px] font-semibold text-good">适用场景</h3>
                <ul className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed text-ink2">
                  {active.whenToUse.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-good" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
              <Card padding="sm">
                <h3 className="text-[12.5px] font-semibold text-bad">避免误用</h3>
                <ul className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed text-ink2">
                  {active.whenNotToUse.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-bad" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </Grid>

            {/* 上一个 / 下一个 */}
            <div className="border-t border-line pt-4">
              <Grid cols={2} gap="sm">
                {prevComp ? (
                  <Card
                    variant="interactive"
                    padding="sm"
                    onClick={() => onNavigate("components", prevComp.id)}
                    className="group flex items-center gap-2.5 text-left hover:border-accent-line"
                  >
                    <Icon name="chevronLeft" size={14} className="shrink-0 text-ink3 group-hover:text-accent" />
                    <div className="min-w-0">
                      <div className="text-[10.5px] text-ink3">上一项</div>
                      <div className="truncate text-[13px] font-medium text-ink group-hover:text-accent">
                        {prevComp.name}
                      </div>
                    </div>
                  </Card>
                ) : (
                  <div />
                )}
                {nextComp ? (
                  <Card
                    variant="interactive"
                    padding="sm"
                    onClick={() => onNavigate("components", nextComp.id)}
                    className="group flex items-center justify-end gap-2.5 text-right hover:border-accent-line"
                  >
                    <div className="min-w-0">
                      <div className="text-[10.5px] text-ink3">下一项</div>
                      <div className="truncate text-[13px] font-medium text-ink group-hover:text-accent">
                        {nextComp.name}
                      </div>
                    </div>
                    <Icon name="chevronRight" size={14} className="shrink-0 text-ink3 group-hover:text-accent" />
                  </Card>
                ) : (
                  <div />
                )}
              </Grid>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
