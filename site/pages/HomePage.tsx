// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { version as pkgVersion } from "../../package.json";

import {
  AccentPicker,
  AnimatedNumber,
  AttachButton,
  AttachmentChip,
  Button,
  Composer,
  GlowFrame,
  Icon,
  Magnetic,
  MenuBarPanel,
  MiniRing,
  Pill,
  SendButton,
  Sparkline,
  StreamingText,
  ThinkingIndicator,
  TrayActionButton,
  TrayActionGrid,
  TrayHeader,
  TrayMetricTile,
  copyText,
  cx,
  easings,
  springs,
  toast,
  useReducedMotionPreference,
  useTheme,
  type IconName,
} from "../../src";
import {
  HeroCurtainLine,
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
} from "../components/MotionChoreography";
import { SpringArena } from "../components/SpringArena";
import type { RoutePage } from "../router";
import { ModelThinkingBar } from "../studio/ModelThinkingBar";
import { INITIAL_MODELS, type ThinkingLevel } from "../studio/studioData";

const STREAM_ANSWERS: Record<ThinkingLevel, string> = {
  off: "极速直出：AppShell + Composer + AreaChart，引入 midou-ui/style.css 即可拥有 7 套光感主题。",
  low: "快速规划：根部包裹 MidouProvider，输入框右侧组合 ModelTrigger + ReasoningPicker + SendButton。",
  medium:
    "均衡推演：以 52px 极简顶栏承载主视图，流式对话复用 GlowFrame + ThinkingIndicator + StreamingText，全站图表与动效自动响应当前强调色。",
  high:
    "深度推演：先通过 llms-full.txt 锁定全部合法导出与 77 枚图标，再以语义 Token 与 useOverlayEscape 构建零幻觉桌面界面。",
  xhigh:
    "极致推演：每一束光晕、每一条阻尼弹簧、每一枚双色图标都源自统一设计系统，让本地 AI 工具拥有媲美原生硬件的细腻手感。",
};

const QUICK_TRIGGERS: ReadonlyArray<{ label: string; level: ThinkingLevel; prompt: string }> = [
  { label: "极速作答", level: "off", prompt: "一句话概括 midou-ui 架构" },
  { label: "均衡规划", level: "medium", prompt: "设计一个本地 AI 推理控制台" },
  { label: "极致推演", level: "xhigh", prompt: "如何让桌面 AI 工具更有质感？" },
];

const INITIAL_SPARK = [64, 70, 68, 78, 84, 81, 88, 92, 89, 94, 91, 95];

export function HomePage({ onNavigate }: { onNavigate: (page: RoutePage, param?: string) => void }) {
  const { accent, resolvedMode, setMode } = useTheme();
  const reduced = useReducedMotionPreference();

  // Chapter 0: 全视口零重渲染指针聚光（fixed inset-0，彻底消除四周裁切割裂）
  const rawSpotX = useMotionValue(50);
  const rawSpotY = useMotionValue(36);
  const rawSpotOpacity = useMotionValue(0.65);
  const spotX = useSpring(rawSpotX, { stiffness: 160, damping: 28, mass: 0.5 });
  const spotY = useSpring(rawSpotY, { stiffness: 160, damping: 28, mass: 0.5 });
  const spotOpacity = useSpring(rawSpotOpacity, { stiffness: 180, damping: 30 });
  const spotlightBg = useMotionTemplate`radial-gradient(540px circle at ${spotX}vw ${spotY}vh, color-mix(in oklab, var(--accent-fill) 16%, transparent) 0%, color-mix(in oklab, var(--accent-fill) 5%, transparent) 40%, transparent 72%)`;

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      rawSpotX.set((e.clientX / vw) * 100);
      rawSpotY.set((e.clientY / vh) * 100);
      rawSpotOpacity.set(1);
    };
    const onLeave = () => {
      rawSpotOpacity.set(0.6);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced, rawSpotX, rawSpotY, rawSpotOpacity]);

  // Chapter 1: 零重渲染 3D 微倾控制台
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 26, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 26, mass: 0.6 });

  // Chapter 1: 悬浮光学 AI 控制台状态
  const [prompt, setPrompt] = useState("设计一个本地 AI 推理控制台");
  const [modelId, setModelId] = useState(INITIAL_MODELS[0].id);
  const [thinking, setThinking] = useState<ThinkingLevel>("medium");
  const [phase, setPhase] = useState<"idle" | "thinking" | "streaming">("idle");
  const [output, setOutput] = useState(STREAM_ANSWERS.medium);
  const [tps, setTps] = useState(92.6);
  const [spark, setSpark] = useState<number[]>(INITIAL_SPARK);
  const [attachments, setAttachments] = useState<Array<{ id: string; name: string; kind: "file" | "code" }>>([]);

  // Chapter 2: macOS 托盘独立本地状态
  const [engineOn, setEngineOn] = useState(true);
  const [turbo, setTurbo] = useState(false);
  const [copiedEndpoint, setCopiedEndpoint] = useState(false);
  const trayTps = engineOn ? (turbo ? tps + 36.4 : tps) : 0;

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      const next = Number((88.5 + Math.random() * 8.4).toFixed(1));
      setTps(next);
      setSpark((prev) => [...prev.slice(1), Math.round(next)]);
    }, 2400);
    return () => window.clearInterval(id);
  }, [reduced]);

  useEffect(() => {
    if (phase === "thinking") {
      const t = window.setTimeout(() => {
        setOutput(STREAM_ANSWERS[thinking]);
        setPhase("streaming");
      }, 900);
      return () => window.clearTimeout(t);
    }
    if (phase === "streaming") {
      const t = window.setTimeout(() => setPhase("idle"), 2600);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [phase, thinking]);

  const handleConsoleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateX.set(-(py * 4.2));
    rawRotateY.set(px * 4.2);
  };

  const handleConsoleLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const firePrompt = (nextPrompt?: string, nextLevel?: ThinkingLevel) => {
    if (!nextPrompt && (phase === "thinking" || phase === "streaming")) {
      setPhase("idle");
      return;
    }
    const text = (nextPrompt ?? prompt).trim();
    if (!text) return;
    if (nextPrompt) setPrompt(nextPrompt);
    if (nextLevel) setThinking(nextLevel);
    setAttachments([]);
    setPhase("thinking");
  };

  const handleCopyEndpoint = async () => {
    await copyText("http://127.0.0.1:9000/v1");
    setCopiedEndpoint(true);
    toast.success("已复制本机接口", "http://127.0.0.1:9000/v1");
    window.setTimeout(() => setCopiedEndpoint(false), 1800);
  };

  return (
    <>
      {/* 全视口无缝指针跟随光学色晕（置于 space-y 容器外，彻底消除底部 margin 裁切） */}
      {!reduced ? (
        <motion.div
          aria-hidden="true"
          className="hero-ambient-spotlight"
          style={{
            opacity: spotOpacity,
            background: spotlightBg,
          }}
        />
      ) : null}

      <div className="space-y-32 sm:space-y-40">
        {/* ——— Chapter 0: 全屏留白光学 Hero ——— */}
      <section className="relative flex min-h-[calc(100vh-148px)] flex-col items-center justify-center px-2 py-12 text-center">

        <div className="relative z-10 flex max-w-[920px] flex-col items-center">
          <motion.div
            initial={reduced ? undefined : { opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.02, ease: easings.out }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/75 px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-wider text-ink2 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-good animate-pulse" />
              MIDOU UI · v{pkgVersion}
            </div>
          </motion.div>

          <h1 className="mt-8 text-[clamp(3.1rem,8.4vw,6.6rem)] font-bold leading-[1.02] tracking-[-0.055em] text-ink">
            <HeroCurtainLine delay={0.08}>精密光感</HeroCurtainLine>
            <HeroCurtainLine delay={0.18}>
              <span className="hero-accent-text">触手可弹</span>
            </HeroCurtainLine>
          </h1>

          <motion.p
            initial={reduced ? undefined : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: easings.out }}
            className="mt-7 max-w-[460px] text-[15.5px] leading-[1.7] text-ink2 sm:text-[17px]"
          >
            面向本地 AI 引擎的多主题、物理动效 React 组件系统。
          </motion.p>

          <motion.div
            initial={reduced ? undefined : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.36, ease: easings.out }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Magnetic>
              <Button
                variant="primary"
                size="md"
                pill
                icon="sparkles"
                onClick={() => onNavigate("studio")}
                className="!h-[46px] !px-7 !text-[14px]"
              >
                体验 MIMI Studio
              </Button>
            </Magnetic>
            <Button
              variant="secondary"
              size="md"
              pill
              icon="layers"
              onClick={() => onNavigate("components")}
              className="!h-[46px] !px-6 !text-[14px]"
            >
              浏览组件文档
            </Button>
          </motion.div>

          {/* 悬浮光感调色坞 */}
          <motion.div
            initial={reduced ? undefined : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...springs.gentle, delay: 0.46 }}
          >
            <div className="glass-panel mt-14 inline-flex flex-wrap items-center justify-center gap-3 rounded-full px-4 py-2.5">
              <AccentPicker size="sm" />
              <span className="hidden h-4 w-px bg-line-strong/70 sm:block" />
              <button
                type="button"
                onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
                className="inline-flex w-[68px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line bg-surface/90 px-3 py-1 text-[11.5px] font-medium text-ink2 transition-colors hover:border-accent-line hover:text-ink"
              >
                <Icon
                  name={resolvedMode === "dark" ? "sun" : "moon"}
                  size={12.5}
                  className="shrink-0 text-accent"
                />
                {resolvedMode === "dark" ? "浅色" : "深色"}
              </button>
              <span className="hidden w-[58px] shrink-0 text-center font-mono text-[10.5px] text-ink3 sm:inline-block">
                {accent}
              </span>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={reduced ? undefined : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.62, ease: easings.out }}
          className="relative z-10 mt-16 flex items-center gap-2 font-mono text-[11px] text-ink3"
        >
          <Icon name="arrowDown" size={12} className="text-accent animate-bounce" />
          滚动感受交互工艺
        </motion.div>
      </section>

      {/* ——— Chapter 1: 唯一视觉主角 — 悬浮流光 AI 控制台 ——— */}
      <section className="space-y-10">
        <ScrollReveal>
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="craft-eyebrow">01 / OPTICAL STREAMING</span>
            <h2 className="text-[clamp(1.9rem,4vw,3rem)] font-bold tracking-[-0.04em] text-ink">
              一束流光，实时推演
            </h2>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.08} distance={28} scale={0.975}>
          <div
            className="diorama-stage relative z-20 mx-auto max-w-[820px]"
            onMouseMove={handleConsoleMove}
            onMouseLeave={handleConsoleLeave}
          >
            {/* 底部悬浮环境光池 */}
            <div
              aria-hidden="true"
              className="animate-orb-pulse pointer-events-none absolute -bottom-10 left-1/2 h-[140px] w-[72%] -translate-x-1/2 rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(ellipse, color-mix(in oklab, var(--accent-fill) 30%, transparent) 0%, transparent 70%)",
              }}
            />

            <motion.div
              className="relative z-10 will-change-transform"
              style={
                reduced
                  ? undefined
                  : { rotateX, rotateY, transformStyle: "preserve-3d" }
              }
            >
              <GlowFrame
                active
                radius={24}
                innerClassName="rounded-[23px] border border-line/80 bg-surface p-6 sm:p-8 flex flex-col gap-6"
              >
                {/* 顶部极简遥测条 */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                  <div className="flex items-center gap-3">
                    <span className="site-brand-mark flex h-9 w-9 items-center justify-center rounded-[11px]">
                      <Icon name="sparkles" size={16} weight="fill" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[13.5px] font-bold text-ink">
                          {modelId}
                        </span>
                        <Pill
                          tone={phase === "idle" ? "good" : "info"}
                          dot
                          pulse={phase !== "idle"}
                          className="min-w-[76px] justify-center"
                        >
                          {phase === "thinking"
                            ? "思考中"
                            : phase === "streaming"
                              ? "流式输出"
                              : "就绪"}
                        </Pill>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="hidden w-[110px] sm:block">
                      <Sparkline data={spark} height={28} color="var(--accent-fill)" />
                    </div>
                    <div className="flex items-baseline gap-1 font-mono tabular-nums">
                      <span className="text-[20px] font-bold text-ink">
                        <AnimatedNumber value={tps} decimals={1} />
                      </span>
                      <span className="text-[11px] text-ink3">tok/s</span>
                    </div>
                    <MiniRing value={68} size={34} tone="auto" />
                  </div>
                </div>

                {/* 流式推理视窗（锁定最小高度 + 平滑淡入淡出，避免切换状态跳动） */}
                <div className="craft-recess flex min-h-[136px] items-center rounded-[16px] p-5 text-[14.5px] leading-[1.75] text-ink">
                  <AnimatePresence mode="wait" initial={false}>
                    {phase === "thinking" ? (
                      <motion.div
                        key="thinking"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16, ease: easings.smooth }}
                        className="w-full"
                      >
                        <ThinkingIndicator
                          variant="orbital"
                          label="正在沿物理动效曲线编排组件…"
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key={output}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16, ease: easings.smooth }}
                        className="w-full"
                      >
                        <StreamingText
                          text={output}
                          active={phase === "streaming"}
                          speedMs={20}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 三枚极简一键触发胶囊 */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {QUICK_TRIGGERS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => firePrompt(item.prompt, item.level)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-well/65 px-3.5 py-1.5 text-[12px] font-medium text-ink2 transition-colors hover:border-accent-line hover:bg-accent-soft hover:text-accent"
                    >
                      <Icon name="spark" size={11.5} />
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* 真实交互 Composer（完全独立，不跳转其他页面） */}
                <Composer
                  glow={phase === "idle" ? "active" : "streaming"}
                  streaming={phase === "streaming"}
                  attachments={
                    attachments.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {attachments.map((att) => (
                          <AttachmentChip
                            key={att.id}
                            name={att.name}
                            kind={att.kind}
                            onRemove={() =>
                              setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                            }
                          />
                        ))}
                      </div>
                    ) : undefined
                  }
                  left={
                    <AttachButton
                      size="sm"
                      count={attachments.length}
                      onClick={() => {
                        const samples = [
                          { name: "prompt-spec.md", kind: "file" as const },
                          { name: "motion-curve.ts", kind: "code" as const },
                          { name: "theme-tokens.css", kind: "code" as const },
                        ];
                        const pick = samples[attachments.length % samples.length];
                        setAttachments((prev) => [...prev, { id: `${Date.now()}`, ...pick }]);
                      }}
                    />
                  }
                  right={
                    <>
                      <ModelThinkingBar
                        size="sm"
                        models={INITIAL_MODELS}
                        selectedModel={modelId}
                        onSelectModel={(m) => {
                          setModelId(m.id);
                          toast.success("已切换模型", m.name);
                        }}
                        thinking={thinking}
                        onThinkingChange={setThinking}
                      />
                      <SendButton
                        size="sm"
                        state={
                          phase === "thinking" || phase === "streaming"
                            ? "streaming"
                            : prompt.trim()
                              ? "ready"
                              : "idle"
                        }
                        onClick={() => firePrompt()}
                      />
                    </>
                  }
                >
                  <input
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") firePrompt();
                    }}
                    placeholder="输入任意问题并回车，感受流光推演…"
                    className="w-full bg-transparent text-[13.5px] text-ink placeholder:text-ink3 focus:outline-none"
                  />
                </Composer>
              </GlowFrame>
            </motion.div>
          </div>
        </ScrollReveal>
      </section>

      {/* ——— Chapter 2: 物理阻尼与桌面级空间光影 ——— */}
      <section className="space-y-10">
        <ScrollReveal>
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="craft-eyebrow">02 / PHYSICS & SPATIAL CRAFT</span>
            <h2 className="text-[clamp(1.9rem,4vw,3rem)] font-bold tracking-[-0.04em] text-ink">
              真实阻尼，桌面级光影
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2">
          {/* 左：可拖拽弹性物理球 */}
          <ScrollReveal delay={0.04} distance={24} className="h-full">
            <SpringArena />
          </ScrollReveal>

          {/* 右：极简 macOS 桌面与发光托盘 */}
          <ScrollReveal delay={0.14} distance={24} className="h-full">
            <div className="desktop-stage flex h-full min-h-[380px] flex-col">
              <div className="macos-menubar flex h-[30px] shrink-0 items-center justify-between px-4 text-[11.5px] font-medium text-ink">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Icon name="sparkles" size={12} weight="fill" className="text-accent" />
                  MIMI
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-ink2 tabular-nums">
                  <span className={cx("h-1.5 w-1.5 rounded-full", engineOn ? "bg-good" : "bg-ink3")} />
                  {engineOn ? `${trayTps.toFixed(1)} tok/s` : "IDLE"}
                </span>
              </div>

              <div className="flex flex-1 items-center justify-center p-6 sm:p-8">
                <MenuBarPanel width={368} caret={false} glow={engineOn}>
                  <TrayHeader
                    title="MIMI Engine"
                    status={engineOn ? (turbo ? "峰值推演" : "运行中") : "已休眠"}
                    statusTone={engineOn ? (turbo ? "accent" : "good") : "neutral"}
                    pulse={engineOn}
                    subtitle="Apple M4 Max · 64 GB"
                  />
                  <TrayActionGrid cols={3}>
                    <TrayActionButton
                      icon="power"
                      label={engineOn ? "休眠" : "唤醒"}
                      variant={engineOn ? "accent" : "default"}
                      active={engineOn}
                      onClick={() =>
                        setEngineOn((v) => {
                          if (v) setTurbo(false);
                          return !v;
                        })
                      }
                    />
                    <TrayActionButton
                      icon="bolt"
                      label={engineOn && turbo ? "标准模式" : "峰值模式"}
                      variant={engineOn && turbo ? "accent" : "default"}
                      active={engineOn && turbo}
                      onClick={() => {
                        setEngineOn(true);
                        setTurbo((prev) => {
                          const next = !prev;
                          toast.info(
                            next ? "已开启峰值模式" : "已切回标准模式",
                            next ? "算力频率拉升至 Metal 峰值" : "平衡功耗与吞吐速率",
                          );
                          return next;
                        });
                      }}
                    />
                    <TrayActionButton
                      icon={copiedEndpoint ? "check" : "copy"}
                      label={copiedEndpoint ? "已复制" : "复制接口"}
                      active={copiedEndpoint}
                      onClick={() => void handleCopyEndpoint()}
                    />
                  </TrayActionGrid>
                  <div className="grid grid-cols-2 gap-2">
                    <TrayMetricTile
                      compact
                      icon="chip"
                      title="显存"
                      value={engineOn ? (turbo ? "38.6" : "22.4") : "0.8"}
                      unit="GB"
                      ring={{ value: engineOn ? (turbo ? 84 : 62) : 4, muted: !engineOn }}
                    />
                    <TrayMetricTile
                      compact
                      icon="bolt"
                      title="速率"
                      value={engineOn ? trayTps.toFixed(1) : "0.0"}
                      unit="t/s"
                      ring={{ value: engineOn ? (turbo ? 96 : 78) : 0, muted: !engineOn }}
                    />
                  </div>
                </MenuBarPanel>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ——— Chapter 3: 极简收尾传送门 ——— */}
      <section className="space-y-10 pb-8">
        <ScrollReveal>
          <div className="flex flex-col items-center gap-3 text-center">
            <h2 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-bold tracking-[-0.04em] text-ink">
              深入探索整套系统
            </h2>
          </div>
        </ScrollReveal>

        <ScrollStagger className="mx-auto grid max-w-[960px] grid-cols-1 gap-4 md:grid-cols-3">
          {(
            [
              {
                page: "studio" as RoutePage,
                icon: "sparkles" as IconName,
                title: "MIMI Studio",
                desc: "完整本地 AI 模拟桌面应用",
              },
              {
                page: "components" as RoutePage,
                icon: "layers" as IconName,
                title: "组件检验台",
                desc: "20 组实时预览与局部换肤",
              },
              {
                page: "ai" as RoutePage,
                icon: "brain" as IconName,
                title: "AI 指导中心",
                desc: "llms.txt 与零幻觉 Prompt 工坊",
              },
            ] as const
          ).map((portal) => (
            <ScrollStaggerItem key={portal.page}>
              <button
                type="button"
                onClick={() => onNavigate(portal.page)}
                className="group craft-frame flex h-full w-full cursor-pointer items-center justify-between gap-4 rounded-[20px] p-5 text-left transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-accent-line"
              >
                <div className="space-y-1">
                  <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-[11px] bg-accent-soft text-accent">
                    <Icon name={portal.icon} size={17} />
                  </span>
                  <div className="text-[15.5px] font-semibold text-ink transition-colors group-hover:text-accent">
                    {portal.title}
                  </div>
                  <div className="text-[12.5px] text-ink2">{portal.desc}</div>
                </div>
                <Icon
                  name="chevronRight"
                  size={16}
                  className="shrink-0 text-ink3 transition-transform group-hover:translate-x-1 group-hover:text-accent"
                />
              </button>
            </ScrollStaggerItem>
          ))}
        </ScrollStagger>

        <ScrollReveal delay={0.18} distance={14}>
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => {
                void copyText("npm install midou-ui motion");
                toast.success("已复制安装命令", "npm install midou-ui motion");
              }}
              className="craft-recess group inline-flex cursor-pointer items-center gap-3 rounded-full px-5 py-2.5 font-mono text-[12.5px] text-ink2 transition-colors hover:border-accent-line hover:text-ink"
            >
              <span>
                <span className="text-accent">$</span> npm install midou-ui motion
              </span>
              <Icon name="copy" size={13.5} className="text-ink3 group-hover:text-accent" />
            </button>
          </div>
        </ScrollReveal>
      </section>
      </div>
    </>
  );
}
