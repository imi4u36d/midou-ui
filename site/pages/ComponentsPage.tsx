// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";
import { motion } from "motion/react";

import {
  Button,
  Card,
  CopyButton,
  Icon,
  Pill,
  SearchInput,
  Segmented,
  SidebarNav,
  Tag,
  copyText,
  cx,
  easings,
  toast,
  useReducedMotionPreference,
  type AccentTheme,
  type IconName,
  type SidebarNavGroup,
} from "../../src";
import { ACCENT_PRESET_DOCS, CATEGORIES, COMPONENTS, type ComponentDoc } from "../../metadata";
import { CodeBlock } from "../components/CodeBlock";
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

## 适用场景
${c.whenToUse.map((x) => `- ${x}`).join("\n")}

## 避免场景
${c.whenNotToUse.map((x) => `- ${x}`).join("\n")}

## 核心 Props
${props}

## 最小示例
\`\`\`tsx
${c.example}
\`\`\``;
}

type StageView = "preview" | "code" | "split";
type StageBackdrop = "dots" | "grid" | "clean";
type StageWidth = "full" | "compact";

export function ComponentsPage({
  selectedId,
  onNavigate,
}: {
  selectedId?: string;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [stageView, setStageView] = useState<StageView>("preview");
  const [backdrop, setBackdrop] = useState<StageBackdrop>("dots");
  const [stageWidth, setStageWidth] = useState<StageWidth>("full");
  const [stageAccent, setStageAccent] = useState<AccentTheme | "global">("global");
  const reduced = useReducedMotionPreference();

  const activeIndex = useMemo(() => {
    const idx = COMPONENTS.findIndex((c) => c.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [selectedId]);

  const active = COMPONENTS[activeIndex];
  const prevComp = activeIndex > 0 ? COMPONENTS[activeIndex - 1] : null;
  const nextComp = activeIndex < COMPONENTS.length - 1 ? COMPONENTS[activeIndex + 1] : null;

  const navGroups = useMemo<SidebarNavGroup[]>(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.map((cat) => {
      const items = COMPONENTS.filter((c) => c.category === cat.id)
        .filter((c) => {
          if (!q) return true;
          return (
            c.name.toLowerCase().includes(q) ||
            c.title.toLowerCase().includes(q) ||
            c.exports.some((e) => e.toLowerCase().includes(q))
          );
        })
        .map((c) => ({
          key: c.id,
          label: c.name,
          icon: cat.icon as IconName,
        }));
      return {
        key: cat.id,
        title: cat.label,
        items,
      };
    }).filter((g) => g.items.length > 0);
  }, [query]);

  const categoryMeta = CATEGORIES.find((cat) => cat.id === active.category);
  const importLine = `import { ${active.exports.join(", ")} } from "midou-ui";`;
  const demoNode = renderComponentDemo(active.id);

  const stageBgClass =
    backdrop === "dots"
      ? "craft-stage-dots"
      : backdrop === "grid"
        ? "craft-stage-grid"
        : "bg-canvas";

  return (
    <div className="relative">
      {/* 左侧目录轨道（桌面端直接 fixed 固定在视口内不动，仅内部列表滚动） */}
      <aside className="mb-6 lg:fixed lg:bottom-5 lg:left-[max(20px,calc((100vw-1280px)/2+20px))] lg:top-[84px] lg:z-20 lg:mb-0 lg:w-[272px]">
        <div className="craft-frame flex max-h-[340px] flex-col rounded-[18px] p-3 backdrop-blur-md lg:h-full lg:max-h-none">
          <div className="mb-2.5 flex shrink-0 items-center justify-between px-1">
            <span className="font-mono text-[10.5px] font-semibold tracking-wider text-ink3 uppercase">
              组件目录
            </span>
            <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-accent">
              {COMPONENTS.length} 组
            </span>
          </div>
          <SearchInput
            value={query}
            onChange={setQuery}
            size="sm"
            placeholder="过滤组件或符号…"
            containerClassName="mb-3 shrink-0"
          />
          <div className="code-scroll min-h-0 flex-1 overflow-y-auto pr-1">
            <SidebarNav
              groups={navGroups}
              value={active.id}
              onChange={(key) => onNavigate("components", key)}
            />
          </div>
        </div>
      </aside>

      {/* 右侧文档检验工作台 */}
      <motion.article
        key={active.id}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0.08 : 0.24, ease: easings.out }}
        className="min-w-0 space-y-6 lg:pl-[296px]"
      >
        {/* 编辑级头部铭牌 */}
        <div className="craft-frame relative overflow-hidden rounded-[22px] p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-[220px] w-[260px] rounded-full blur-3xl opacity-70"
            style={{
              background:
                "radial-gradient(circle, color-mix(in oklab, var(--accent-fill) 18%, transparent) 0%, transparent 70%)",
            }}
          />

          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Tag>{categoryMeta?.label ?? active.category}</Tag>
                {active.featured ? <Pill tone="accent" dot>核心推荐</Pill> : null}
                <span className="font-mono text-[11px] text-ink3">
                  #{active.id}
                </span>
              </div>
              <h1 className="mt-3 text-[30px] font-bold tracking-tight text-ink sm:text-[34px]">
                {active.name}
              </h1>
              <p className="mt-1 text-[15px] font-medium text-ink2">{active.title}</p>
              <p className="mt-2.5 max-w-[680px] text-[13.5px] leading-[1.7] text-ink2">
                {active.summary}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <Button
                variant="primary"
                size="sm"
                icon="sparkles"
                onClick={() => {
                  void copyText(buildComponentAiMarkdown(active));
                  toast.success("已复制 AI 上下文", `${active.name} · 完整 Props / 选型 / 示例`);
                }}
              >
                Copy for AI
              </Button>
              {active.id === "composer" ||
              active.id === "menubar-tray" ||
              active.id === "charts" ||
              active.id === "app-shell" ? (
                <Button
                  variant="soft"
                  size="sm"
                  icon="external"
                  onClick={() => onNavigate("studio")}
                >
                  在模拟 App 中体验
                </Button>
              ) : null}
            </div>
          </div>

          {/* 可点击导出符号芯片 */}
          <div className="relative mt-5 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[10.5px] text-ink3">导出符号:</span>
            {active.exports.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => {
                  const snippet = `import { ${sym} } from "midou-ui";`;
                  void copyText(snippet);
                  toast.success("已复制导入", snippet);
                }}
                className="cursor-pointer rounded-[7px] border border-line bg-well/70 px-2 py-0.5 font-mono text-[11px] font-medium text-ink2 transition-colors hover:border-accent-line hover:bg-accent-soft hover:text-accent"
                title={`点击复制 ${sym} 导入语句`}
              >
                {sym}
              </button>
            ))}
          </div>

          <div className="craft-recess relative mt-4 flex items-center justify-between gap-3 rounded-[12px] px-3.5 py-2.5 font-mono text-[12px] text-ink2">
            <span className="truncate">{importLine}</span>
            <CopyButton text={importLine} size="iconXs" label="复制导入语句" />
          </div>
        </div>

        {/* 统一交互画布工作台（预览 / 代码 / 分屏 + 局部主题作用域 + 背景切换） */}
        {demoNode ? (
          <section className="craft-frame rounded-[20px]">
            {/* 检验器工具栏 */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-[20px] border-b border-line bg-well/40 px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <Segmented<StageView>
                  size="sm"
                  value={stageView}
                  onChange={setStageView}
                  options={[
                    { value: "preview", label: "预览", icon: "eye" },
                    { value: "code", label: "代码", icon: "code" },
                    { value: "split", label: "分屏", icon: "layers" },
                  ]}
                />
              </div>

              {stageView !== "code" ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* 局部主题作用域色点 */}
                  <div className="flex items-center gap-1 rounded-full border border-line bg-surface/85 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setStageAccent("global")}
                      className={cx(
                        "cursor-pointer rounded-full px-1.5 py-0.5 text-[10px] font-medium transition-colors",
                        stageAccent === "global"
                          ? "bg-accent-soft text-accent"
                          : "text-ink3 hover:text-ink",
                      )}
                      title="跟随全局主题"
                    >
                      全局
                    </button>
                    {ACCENT_PRESET_DOCS.map((preset) => {
                      const activeDot = stageAccent === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          data-accent={preset.id}
                          onClick={() => setStageAccent(preset.id)}
                          aria-label={`局部预览主题：${preset.label}`}
                          title={`局部预览：${preset.label}`}
                          className={cx(
                            "h-3.5 w-3.5 cursor-pointer rounded-full bg-accent-fill transition-transform",
                            activeDot
                              ? "scale-110 ring-2 ring-ink ring-offset-1 ring-offset-surface"
                              : "opacity-75 hover:opacity-100 hover:scale-110",
                          )}
                        />
                      );
                    })}
                  </div>

                  {/* 画布底纹 */}
                  <Segmented<StageBackdrop>
                    size="sm"
                    value={backdrop}
                    onChange={setBackdrop}
                    options={[
                      { value: "dots", label: "点阵" },
                      { value: "grid", label: "网格" },
                      { value: "clean", label: "纯净" },
                    ]}
                  />

                  {/* 宽度开关 */}
                  <button
                    type="button"
                    onClick={() => setStageWidth((w) => (w === "full" ? "compact" : "full"))}
                    className="hidden h-[28px] cursor-pointer items-center gap-1 rounded-[8px] border border-line bg-surface/80 px-2.5 text-[11px] font-medium text-ink2 transition-colors hover:border-line-strong hover:text-ink sm:inline-flex"
                    title="切换预览容器宽度"
                  >
                    {stageWidth === "full" ? "全宽" : "居中紧凑"}
                  </button>
                </div>
              ) : null}
            </div>

            {/* 舞台主体 */}
            <div
              className={cx(
                stageView === "split" && "grid grid-cols-1 divide-y divide-line xl:grid-cols-12 xl:divide-x xl:divide-y-0",
              )}
            >
              {stageView !== "code" ? (
                <div
                  data-accent={stageAccent === "global" ? undefined : stageAccent}
                  className={cx(
                    "relative p-5 sm:p-7 transition-colors",
                    stageBgClass,
                    // 舞台不再 overflow 裁剪（弹层需逸出画布），圆角改由内部面板各自承担。
                    stageView === "split"
                      ? "xl:col-span-7 xl:rounded-bl-[20px]"
                      : "rounded-b-[20px]",
                  )}
                >
                  {stageAccent !== "global" ? (
                    <span className="absolute right-3 top-3 rounded-full border border-accent-line/60 bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-accent">
                      data-accent=&quot;{stageAccent}&quot;
                    </span>
                  ) : null}
                  <div
                    className={cx(
                      "mx-auto w-full transition-[max-width] duration-300 ease-out",
                      stageWidth === "compact" ? "max-w-[480px]" : "max-w-[1000px]",
                    )}
                  >
                    {demoNode}
                  </div>
                </div>
              ) : null}

              {stageView !== "preview" ? (
                <div
                  className={cx(
                    "rounded-b-[20px] p-3 sm:p-4",
                    stageView === "split" && "xl:col-span-5 xl:rounded-bl-none",
                  )}
                >
                  <CodeBlock
                    code={active.example}
                    title={`${active.id}.tsx`}
                    maxHeight={stageView === "split" ? 420 : 480}
                  />
                </div>
              ) : null}
            </div>
          </section>
        ) : (
          <CodeBlock code={active.example} title={`${active.id}.tsx`} />
        )}

        {/* Props API 表格 */}
        <Card className="craft-frame overflow-hidden !p-0">
          <div className="flex items-center justify-between border-b border-line bg-well/35 px-5 py-3.5">
            <h2 className="flex items-center gap-2 text-[14px] font-semibold text-ink">
              <Icon name="code" size={14} className="text-accent" />
              核心 Props API
            </h2>
            <span className="rounded-full bg-well px-2 py-0.5 font-mono text-[11px] text-ink3">
              {active.props.length} 项
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line bg-well/55 text-[11px] font-semibold text-ink3 uppercase">
                  <th className="px-5 py-2.5">Prop</th>
                  <th className="px-5 py-2.5">类型</th>
                  <th className="px-5 py-2.5">默认值</th>
                  <th className="px-5 py-2.5">说明</th>
                </tr>
              </thead>
              <tbody>
                {active.props.map((p) => (
                  <tr
                    key={p.name}
                    className="border-b border-line/60 transition-colors last:border-b-0 hover:bg-well/35"
                  >
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-[12px] font-semibold text-ink">
                      {p.name}
                      {p.required ? <span className="ml-1 text-bad">*</span> : null}
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-block rounded-[6px] border border-accent-line/35 bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] text-accent">
                        {p.type}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-[11.5px] text-ink3">
                      {p.defaultValue ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-ink2">{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* 统一双栏 Do / Don't 规范面板 */}
        <div className="craft-frame grid grid-cols-1 divide-y divide-line overflow-hidden rounded-[20px] md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="relative space-y-3 p-5">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-good/75" aria-hidden="true" />
            <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-good">
              <Icon name="checkCircle" size={16} />
              推荐用法（When to Use）
            </h3>
            <ul className="space-y-2 text-[13px] leading-relaxed text-ink2">
              {active.whenToUse.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-good" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative space-y-3 p-5">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-bad/75" aria-hidden="true" />
            <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-bad">
              <Icon name="alertCircle" size={16} />
              避免误用（When NOT to Use）
            </h3>
            <ul className="space-y-2 text-[13px] leading-relaxed text-ink2">
              {active.whenNotToUse.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-bad" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* AI Compact Rule 速记条 */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[15px] border border-accent-line/60 bg-accent-soft px-4 py-3.5">
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[10.5px] font-semibold tracking-wider text-accent uppercase">
              AI Compact Rule
            </div>
            <p className="mt-0.5 text-[12.5px] text-ink">{active.aiSnippet}</p>
          </div>
          <CopyButton text={active.aiSnippet} size="iconSm" label="复制 AI 规则" />
        </div>

        {/* 上一组 / 下一组 连续浏览导航 */}
        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
          {prevComp ? (
            <button
              type="button"
              onClick={() => onNavigate("components", prevComp.id)}
              className="group craft-frame flex cursor-pointer items-center gap-3 rounded-[15px] p-4 text-left transition-colors hover:border-accent-line"
            >
              <Icon name="chevronLeft" size={16} className="text-ink3 transition-transform group-hover:-translate-x-0.5 group-hover:text-accent" />
              <div className="min-w-0">
                <div className="font-mono text-[10px] text-ink3 uppercase">上一组</div>
                <div className="truncate text-[14px] font-semibold text-ink group-hover:text-accent transition-colors">
                  {prevComp.name}
                </div>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextComp ? (
            <button
              type="button"
              onClick={() => onNavigate("components", nextComp.id)}
              className="group craft-frame flex cursor-pointer items-center justify-end gap-3 rounded-[15px] p-4 text-right transition-colors hover:border-accent-line"
            >
              <div className="min-w-0">
                <div className="font-mono text-[10px] text-ink3 uppercase">下一组</div>
                <div className="truncate text-[14px] font-semibold text-ink group-hover:text-accent transition-colors">
                  {nextComp.name}
                </div>
              </div>
              <Icon name="chevronRight" size={16} className="text-ink3 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
            </button>
          ) : null}
        </div>
      </motion.article>
    </div>
  );
}
