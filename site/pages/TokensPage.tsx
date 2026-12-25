// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState, type CSSProperties } from "react";
import { motion } from "motion/react";

import {
  Button,
  ICON_NAMES,
  Icon,
  Pill,
  SearchInput,
  Segmented,
  copyText,
  cx,
  springs,
  toast,
  useTheme,
  type IconName,
  type IconWeight,
} from "../../src";
import { ACCENT_PRESET_DOCS, SPRING_DOCS, TOKEN_DOCS } from "../../metadata";
import { SpringCurveSvg } from "../components/SpringCurveSvg";
import { ScrollReveal } from "../components/MotionChoreography";

const CUSTOM_HEX_PRESETS = ["#8b5cf6", "#0ea5e9", "#10b981", "#f43f5e", "#f59e0b"] as const;

type PhysicsMode = "slide" | "scale" | "lift";

export function TokensPage() {
  const { accent, setAccent, iconWeight, setIconWeight } = useTheme();
  const [customHex, setCustomHex] = useState("#8b5cf6");
  const [physicsMode, setPhysicsMode] = useState<PhysicsMode>("slide");
  const [firedMap, setFiredMap] = useState<Record<string, boolean>>({});
  const [allFired, setAllFired] = useState(false);
  const [iconQuery, setIconQuery] = useState("");
  const [inspectedIcon, setInspectedIcon] = useState<IconName>("sparkles");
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

  const toggleAllSprings = () => {
    const next = !allFired;
    setAllFired(next);
    const map: Record<string, boolean> = {};
    for (const sp of SPRING_DOCS) map[sp.name] = next;
    setFiredMap(map);
  };

  const toggleOneSpring = (name: string) => {
    setFiredMap((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <div className="space-y-14 overflow-x-clip">
      <ScrollReveal distance={16}>
        <section className="space-y-2.5 pt-2">
          <span className="craft-eyebrow">OPTICAL TOKENS & PHYSICS LAB</span>
          <h1 className="text-[32px] font-bold tracking-tight text-ink sm:text-[40px]">
            光学令牌、材质层级与
            <span className="hero-accent-text">物理观测台</span>
          </h1>
          <p className="max-w-[680px] text-[14.5px] leading-[1.7] text-ink2">
            7 套 WCAG 校准主题色、自定义色合成器、RK4 真实弹簧响应波形、5 阶物理表面堆叠与 77 枚双色图标检验台。
          </p>
        </section>
      </ScrollReveal>

      {/* Band 1: 7 套强调色光感标本 + 自定义色合成器 */}
      <ScrollReveal delay={0.04}>
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-[20px] font-bold text-ink">
            7 套预设强调色（局部 <code className="font-mono text-accent">data-accent</code> 独立作用域）
          </h2>
          <p className="text-[12.5px] text-ink2">每张卡片都是独立渲染的主题作用域标本，互不干扰。</p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {ACCENT_PRESET_DOCS.map((preset) => {
            const activeGlobal = accent === preset.id;
            return (
              <div
                key={preset.id}
                data-accent={preset.id}
                className={cx(
                  "relative flex flex-col justify-between gap-3.5 overflow-hidden rounded-[18px] border bg-surface p-4 shadow-[var(--shadow-control)] transition-colors",
                  activeGlobal ? "border-accent-line" : "border-line hover:border-accent-line/70",
                )}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full blur-2xl opacity-35"
                  style={{ background: "var(--accent-fill)" }}
                />

                <div className="relative space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-ink">
                      <span className="h-3.5 w-3.5 rounded-full bg-accent-fill shadow-[0_0_10px_var(--accent-fill)]" />
                      {preset.label}
                    </span>
                    <span className="font-mono text-[10.5px] font-semibold text-accent">
                      {preset.id}
                    </span>
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-ink2">{preset.mood}</p>
                  {/* 微缩进度条标本 */}
                  <div className="pt-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-well">
                      <div className="h-full w-2/3 rounded-full bg-accent-fill" />
                    </div>
                  </div>
                </div>

                <div className="relative flex items-center justify-between gap-2 pt-1">
                  <Pill tone="accent" dot>示例状态</Pill>
                  <Button
                    size="xs"
                    variant={activeGlobal ? "primary" : "soft"}
                    onClick={() => {
                      setAccent(preset.id);
                      toast.success(`已应用全局主题：${preset.label}`);
                    }}
                  >
                    {activeGlobal ? "当前全局" : "设为全局"}
                  </Button>
                </div>
              </div>
            );
          })}

          {/* 自定义品牌色实时合成器 */}
          <div
            style={customScopeStyle}
            className="flex flex-col justify-between gap-3.5 rounded-[18px] border border-accent-line/70 bg-accent-soft p-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-ink">自定义色合成器</span>
                <input
                  type="color"
                  value={customHex}
                  onChange={(e) => setCustomHex(e.target.value)}
                  className="h-6 w-8 cursor-pointer rounded border border-line bg-transparent p-0"
                  aria-label="选择自定义品牌色"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {CUSTOM_HEX_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setCustomHex(hex)}
                    style={{ background: hex }}
                    aria-label={`选择预设色 ${hex}`}
                    className={cx(
                      "h-4.5 w-4.5 cursor-pointer rounded-full transition-transform hover:scale-110",
                      customHex.toLowerCase() === hex.toLowerCase() &&
                        "ring-2 ring-ink ring-offset-1 ring-offset-surface",
                    )}
                  />
                ))}
              </div>

              {/* 派生令牌实时条 */}
              <div className="grid grid-cols-3 gap-1.5 font-mono text-[9.5px] text-ink2">
                <div className="rounded-[6px] border border-accent-line bg-accent-soft py-1 text-center">
                  soft
                </div>
                <div className="rounded-[6px] border-2 border-accent-line bg-surface py-1 text-center">
                  line
                </div>
                <div className="rounded-[6px] bg-accent-fill py-1 text-center text-white">
                  fill
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-accent">{customHex}</span>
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
      </ScrollReveal>

      {/* Band 2: RK4 物理弹簧观测台 */}
      <ScrollReveal>
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="craft-eyebrow">SPRING PHYSICS OBSERVATORY</span>
            <h2 className="mt-1.5 text-[22px] font-bold text-ink">
              物理弹簧实验室（点击单条或全部同步发射）
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Segmented<PhysicsMode>
              size="sm"
              value={physicsMode}
              onChange={setPhysicsMode}
              options={[
                { value: "slide", label: "位移" },
                { value: "scale", label: "缩放" },
                { value: "lift", label: "悬浮" },
              ]}
            />
            <Button variant="primary" size="sm" icon="bolt" onClick={toggleAllSprings}>
              {allFired ? "全部复位" : "同步发射对比"}
            </Button>
          </div>
        </div>

        <div className="craft-frame divide-y divide-line overflow-hidden rounded-[20px]">
          {SPRING_DOCS.map((sp) => {
            const isFired = Boolean(firedMap[sp.name]);
            return (
              <div
                key={sp.name}
                onClick={() => toggleOneSpring(sp.name)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleOneSpring(sp.name);
                  }
                }}
                className="grid cursor-pointer grid-cols-1 items-center gap-4 p-4 transition-colors hover:bg-well/35 md:grid-cols-12"
              >
                <div className="space-y-1 md:col-span-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[13px] font-bold text-accent">
                      springs.{sp.name}
                    </span>
                    <span className="rounded-full bg-well px-2 py-0.5 font-mono text-[10px] text-ink3">
                      {sp.stiffness} / {sp.damping} / {sp.mass}
                    </span>
                  </div>
                  <div className="text-[11.5px] text-ink2">{sp.usage}</div>
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {sp.components.slice(0, 3).map((comp) => (
                      <span
                        key={comp}
                        className="rounded border border-line bg-surface/80 px-1.5 py-0.5 font-mono text-[9.5px] text-ink3"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 真实 RK4 响应波形 */}
                <div className="craft-recess flex items-center justify-center rounded-[10px] px-2 py-1 md:col-span-2">
                  <SpringCurveSvg
                    stiffness={sp.stiffness}
                    damping={sp.damping}
                    mass={sp.mass}
                    className="h-[40px] w-full max-w-[132px]"
                  />
                </div>

                {/* 交互式物理演示轨道（三模式统一 h-12，切换零高度跳动） */}
                <div className="md:col-span-6">
                  {physicsMode === "slide" ? (
                    <div className="flex h-12 items-center">
                      <div className="relative h-9 w-full overflow-hidden rounded-full border border-line bg-well px-1">
                        <motion.div
                          animate={{ x: isFired ? "calc(100% - 48px)" : "0px" }}
                          transition={springs[sp.name]}
                          className="flex h-full w-full items-center"
                        >
                          <span className="spring-puck block h-7 w-12 rounded-full" />
                        </motion.div>
                      </div>
                    </div>
                  ) : physicsMode === "scale" ? (
                    <div className="flex h-12 items-center justify-center rounded-[12px] border border-line bg-well/60">
                      <motion.span
                        animate={{ scale: isFired ? 1.42 : 0.85 }}
                        transition={springs[sp.name]}
                        className="spring-puck inline-flex h-7 items-center rounded-full px-4 font-mono text-[10.5px] font-bold text-on-accent"
                      >
                        {sp.name}
                      </motion.span>
                    </div>
                  ) : (
                    <div className="flex h-12 items-end justify-center overflow-hidden rounded-[12px] border border-line bg-well/60 pb-1.5">
                      <motion.span
                        animate={{ y: isFired ? -14 : 0 }}
                        transition={springs[sp.name]}
                        className="spring-puck inline-flex h-6 items-center rounded-[8px] px-5 font-mono text-[10.5px] font-bold text-on-accent"
                      >
                        ↑ Lift
                      </motion.span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </ScrollReveal>

      {/* Band 3: 5 阶物理材质堆栈 + 语义 Token 色卡墙 */}
      <ScrollReveal>
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-[20px] font-bold text-ink">5 阶表面材质与语义 Token 色卡墙</h2>
          <p className="text-[12.5px] text-ink2">从底层画布到悬浮毛玻璃的物理光影层次，点击任意令牌即可复制。</p>
        </div>

        {/* 物理层级可视化条 */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { name: "canvas", cls: "bg-canvas border border-line", note: "底层画布" },
            { name: "well", cls: "craft-recess", note: "内凹凹槽" },
            { name: "surface", cls: "surface-card", note: "主卡片层" },
            { name: "raised", cls: "bg-raised border border-line-strong shadow-md", note: "抬升浮层" },
            { name: "glass", cls: "glass-panel", note: "毛玻璃层" },
          ].map((layer, idx) => (
            <div
              key={layer.name}
              className={cx(
                "flex h-[92px] flex-col justify-between rounded-[14px] p-3.5 transition-transform hover:-translate-y-1",
                layer.cls,
              )}
            >
              <span className="font-mono text-[10px] font-semibold text-ink3">L{idx}</span>
              <div>
                <div className="font-mono text-[12.5px] font-bold text-ink">{layer.name}</div>
                <div className="text-[11px] text-ink3">{layer.note}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            size="sm"
            value={tokenGroup}
            onChange={setTokenGroup}
            options={[
              { value: "all", label: "全部" },
              { value: "surface", label: "表面" },
              { value: "ink", label: "文字" },
              { value: "border", label: "边框" },
              { value: "accent", label: "强调" },
              { value: "semantic", label: "状态" },
              { value: "shadow", label: "光影" },
            ]}
          />
          <span className="font-mono text-[11px] text-ink3">
            共 {filteredTokens.length} 项令牌
          </span>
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
              className="group craft-frame cursor-pointer rounded-[14px] p-3.5 text-left transition-colors hover:border-accent-line"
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
                  <div className="truncate font-mono text-[12px] font-semibold text-ink">
                    {t.name}
                  </div>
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
      </ScrollReveal>

      {/* Band 4: Phosphor 77 图标检验工作台 */}
      <ScrollReveal>
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-bold text-ink">
              全部 {ICON_NAMES.length} 枚语义图标检验台
            </h2>
            <p className="mt-0.5 text-[12.5px] text-ink2">
              全局切换字重会同步影响整座官网与 MIMI Studio；点击任意图标即可放大检验并复制 JSX。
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

        {/* 固定光学放大检验条 */}
        <div className="craft-frame flex flex-wrap items-center justify-between gap-4 rounded-[18px] p-4 sm:px-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="craft-stage-dots flex items-end gap-3 rounded-[12px] border border-line px-4 py-2.5">
              <div className="flex flex-col items-center gap-1">
                <Icon name={inspectedIcon} size={16} className="text-ink2" />
                <span className="font-mono text-[9px] text-ink3">16</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Icon name={inspectedIcon} size={24} className="text-ink" />
                <span className="font-mono text-[9px] text-ink3">24</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Icon name={inspectedIcon} size={36} className="text-accent" />
                <span className="font-mono text-[9px] text-accent">36</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[15px] font-bold text-ink">
                  {inspectedIcon}
                </span>
                <Pill tone="accent">{iconWeight}</Pill>
              </div>
              <div className="mt-1 font-mono text-[11.5px] text-ink3">
                {`<Icon name="${inspectedIcon}" />`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="primary"
              icon="copy"
              onClick={() => {
                const jsx = `<Icon name="${inspectedIcon}" />`;
                void copyText(jsx);
                toast.success("已复制 JSX", jsx);
              }}
            >
              复制 JSX
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon="code"
              onClick={() => {
                const jsx = `<Icon name="${inspectedIcon}" size={20} weight="${iconWeight}" />`;
                void copyText(jsx);
                toast.success("已复制完整 JSX", jsx);
              }}
            >
              复制带尺寸 JSX
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9">
          {filteredIcons.map((name) => {
            const selected = name === inspectedIcon;
            return (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setInspectedIcon(name);
                  const jsx = `<Icon name="${name}" />`;
                  void copyText(jsx);
                  toast.success("已选中并复制图标", jsx);
                }}
                className={cx(
                  "group flex cursor-pointer flex-col items-center gap-2 rounded-[12px] border px-2 py-3 transition-[border-color,transform,background-color] hover:-translate-y-0.5",
                  selected
                    ? "border-accent-line bg-accent-soft"
                    : "border-line bg-surface hover:border-accent-line",
                )}
              >
                <Icon
                  name={name}
                  size={20}
                  className={cx(
                    "transition-colors",
                    selected ? "text-accent" : "text-ink2 group-hover:text-accent",
                  )}
                />
                <span
                  className={cx(
                    "max-w-full truncate font-mono text-[10px]",
                    selected ? "font-semibold text-accent" : "text-ink3 group-hover:text-ink",
                  )}
                >
                  {name}
                </span>
              </button>
            );
          })}
        </div>
      </section>
      </ScrollReveal>
    </div>
  );
}
