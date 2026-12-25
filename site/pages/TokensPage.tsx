// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState, type CSSProperties } from "react";
import { motion } from "motion/react";

import {
  Button,
  Card,
  ICON_NAMES,
  Icon,
  Pill,
  SearchInput,
  Segmented,
  Tag,
  copyText,
  springs,
  toast,
  useTheme,
  type IconWeight,
} from "../../src";
import { ACCENT_PRESET_DOCS, SPRING_DOCS, TOKEN_DOCS } from "../../metadata";

export function TokensPage() {
  const { accent, setAccent, iconWeight, setIconWeight } = useTheme();
  const [customHex, setCustomHex] = useState("#8b5cf6");
  const [fired, setFired] = useState(false);
  const [iconQuery, setIconQuery] = useState("");
  const [tokenGroup, setTokenGroup] = useState<string>("all");

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return ICON_NAMES;
    return ICON_NAMES.filter((n) => n.toLowerCase().includes(q));
  }, [iconQuery]);

  const filteredTokens = useMemo(() => {
    if (tokenGroup === "all") return TOKEN_DOCS;
    return TOKEN_DOCS.filter((t) => t.group === tokenGroup);
  }, [tokenGroup]);

  const customScopeStyle = {
    "--accent": customHex,
    "--accent-fill": customHex,
    "--accent-soft": `color-mix(in oklab, ${customHex} 16%, transparent)`,
    "--accent-line": `color-mix(in oklab, ${customHex} 38%, transparent)`,
    "--accent-ring": `color-mix(in oklab, ${customHex} 28%, transparent)`,
  } as CSSProperties;

  return (
    <div className="space-y-12">
      <section className="space-y-3 pt-2">
        <Tag>TOKENS & PHYSICS LAB</Tag>
        <h1 className="text-[32px] font-bold tracking-tight text-ink sm:text-[38px]">
          设计令牌、主题作用域与物理实验室
        </h1>
        <p className="max-w-[680px] text-[14.5px] text-ink2">
          7 套 WCAG 校准主题色、语义 CSS 变量墙、6 条可同步发射对比的弹簧曲线与全部 77 枚双色图标。
        </p>
      </section>

      {/* 7 套强调色局部作用域矩阵 + 自定义品牌色 */}
      <section className="space-y-4">
        <h2 className="text-[20px] font-bold text-ink">
          7 套预设强调色（支持局部 <code className="font-mono text-accent">data-accent</code> 嵌套作用域）
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACCENT_PRESET_DOCS.map((preset) => (
            <div
              key={preset.id}
              data-accent={preset.id}
              className="flex flex-col justify-between gap-3 rounded-[16px] border border-accent-line/65 bg-surface p-4 shadow-[var(--shadow-control)]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink">
                    <span className="h-3.5 w-3.5 rounded-full bg-accent-fill" />
                    {preset.label}
                  </span>
                  <span className="font-mono text-[10.5px] text-accent">{preset.id}</span>
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink2">{preset.mood}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <Pill tone="accent" dot>示例状态</Pill>
                <Button
                  size="xs"
                  variant={accent === preset.id ? "primary" : "soft"}
                  onClick={() => {
                    setAccent(preset.id);
                    toast.success(`已应用全局主题：${preset.label}`);
                  }}
                >
                  {accent === preset.id ? "当前全局" : "设为全局"}
                </Button>
              </div>
            </div>
          ))}

          {/* 自定义品牌色实时实验 */}
          <div
            style={customScopeStyle}
            className="flex flex-col justify-between gap-3 rounded-[16px] border border-accent-line/70 bg-accent-soft p-4"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-ink">自定义品牌色</span>
                <input
                  type="color"
                  value={customHex}
                  onChange={(e) => setCustomHex(e.target.value)}
                  className="h-6 w-8 cursor-pointer rounded border border-line bg-transparent p-0"
                  aria-label="选择自定义品牌色"
                />
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink2">
                仅覆写 <code className="font-mono">--accent</code> 与 <code className="font-mono">--accent-fill</code>，派生色自动重算。
              </p>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-accent">{customHex}</span>
              <Button
                size="xs"
                variant="primary"
                onClick={() => {
                  void copyText(`--accent: ${customHex};\n--accent-fill: ${customHex};`);
                  toast.success("已复制自定义 CSS 变量");
                }}
              >
                复制变量
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 物理弹簧实验室 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-bold text-ink">物理弹簧实验室（Spring Physics Lab）</h2>
            <p className="mt-0.5 text-[13px] text-ink2">
              点击同步发射，直观感受刚度（stiffness）、阻尼（damping）与质量（mass）带来的物理差异。
            </p>
          </div>
          <Button variant="primary" size="sm" icon="bolt" onClick={() => setFired((v) => !v)}>
            {fired ? "全部复位" : "同步发射对比"}
          </Button>
        </div>

        <Card className="space-y-3">
          {SPRING_DOCS.map((sp) => (
            <div key={sp.name} className="grid grid-cols-1 items-center gap-3 border-b border-line/60 pb-3 last:border-b-0 last:pb-0 md:grid-cols-12">
              <div className="md:col-span-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[13px] font-bold text-accent">springs.{sp.name}</span>
                  <span className="font-mono text-[10.5px] text-ink3">
                    {sp.stiffness} / {sp.damping} / {sp.mass}
                  </span>
                </div>
                <div className="text-[11.5px] text-ink2">{sp.usage}</div>
              </div>
              <div className="relative h-8 overflow-hidden rounded-full border border-line bg-well px-1 md:col-span-8">
                <motion.div
                  animate={{ x: fired ? "calc(100% - 48px)" : "0px" }}
                  transition={springs[sp.name]}
                  className="flex h-full w-full items-center"
                >
                  <span className="spring-puck block h-6 w-12 rounded-full" />
                </motion.div>
              </div>
            </div>
          ))}
        </Card>
      </section>

      {/* 语义 Token 色卡墙 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] font-bold text-ink">语义 Token 色卡墙（点击复制）</h2>
          <Segmented
            size="sm"
            value={tokenGroup}
            onChange={setTokenGroup}
            options={[
              { value: "all", label: "全部" },
              { value: "surface", label: "表面" },
              { value: "ink", label: "文字" },
              { value: "accent", label: "强调" },
              { value: "semantic", label: "状态" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filteredTokens.map((t) => (
            <button
              key={t.name}
              type="button"
              onClick={() => {
                const target = t.tailwindClass ?? `var(${t.name})`;
                void copyText(target);
                toast.success("已复制令牌", target);
              }}
              className="group cursor-pointer rounded-[13px] border border-line bg-surface p-3.5 text-left transition-colors hover:border-accent-line"
            >
              <div className="flex items-center gap-3">
                {t.group !== "shadow" && t.group !== "radius" ? (
                  <span
                    className="h-9 w-9 shrink-0 rounded-[9px] border border-line-strong/60"
                    style={{ background: `var(${t.name})` }}
                  />
                ) : (
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-line bg-well text-ink3"
                    style={t.group === "shadow" ? { boxShadow: `var(${t.name})` } : undefined}
                  >
                    <Icon name={t.group === "radius" ? "layers" : "spark"} size={14} />
                  </span>
                )}
                <div className="min-w-0">
                  <div className="truncate font-mono text-[12px] font-semibold text-ink">{t.name}</div>
                  {t.tailwindClass ? (
                    <div className="font-mono text-[10.5px] text-accent">{t.tailwindClass}</div>
                  ) : null}
                </div>
              </div>
              <div className="mt-2.5 text-[11.5px] text-ink2">{t.usage}</div>
            </button>
          ))}
        </div>
      </section>

      {/* 77 枚 Phosphor 图标库 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-bold text-ink">
              全部 {ICON_NAMES.length} 枚语义图标（点击复制 JSX）
            </h2>
            <p className="mt-0.5 text-[12.5px] text-ink2">
              全局切换字重会同步影响整座官网与 MIMI Studio 模拟 App。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={iconQuery}
              onChange={setIconQuery}
              size="sm"
              placeholder="搜索图标名…"
              containerClassName="w-[180px]"
            />
            <Segmented<IconWeight>
              size="sm"
              value={iconWeight}
              onChange={setIconWeight}
              options={[
                { value: "duotone", label: "duotone" },
                { value: "regular", label: "regular" },
                { value: "bold", label: "bold" },
                { value: "fill", label: "fill" },
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9">
          {filteredIcons.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                const jsx = `<Icon name="${name}" />`;
                void copyText(jsx);
                toast.success("已复制图标 JSX", jsx);
              }}
              className="group flex cursor-pointer flex-col items-center gap-2 rounded-[12px] border border-line bg-surface px-2 py-3 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-accent-line"
            >
              <Icon name={name} size={20} className="text-ink2 transition-colors group-hover:text-accent" />
              <span className="max-w-full truncate font-mono text-[10px] text-ink3 group-hover:text-ink">
                {name}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
