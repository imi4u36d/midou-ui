// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
  ACCENT_PRESETS,
  AccentPicker,
  AnimatedNumber,
  AppShell,
  AreaChart,
  AttachButton,
  AttachmentChip,
  BarChart,
  Button,
  Callout,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Checkbox,
  Collapsible,
  Composer,
  ComposerToggle,
  CopyButton,
  Divider,
  DonutChart,
  Drawer,
  Empty,
  Field,
  GlowFrame,
  Grid,
  HeatmapChart,
  Icon,
  IconButton,
  Input,
  Kbd,
  Magnetic,
  MarqueeText,
  MenuBarPanel,
  MenuDivider,
  MenuItem,
  MenuLabel,
  Metric,
  MidouProvider,
  MiniRing,
  Modal,
  ModelTrigger,
  MorphPill,
  Pill,
  Popover,
  Progress,
  PulseDot,
  RadialGauge,
  ReasoningPicker,
  ResourceMeter,
  Reveal,
  Row,
  SearchInput,
  SectionHeader,
  Segmented,
  Select,
  SendButton,
  SettingsGroup,
  SidebarNav,
  Skeleton,
  Slider,
  Sparkline,
  Spinner,
  SplitPane,
  SpotlightCard,
  StaggerItem,
  StaggerList,
  StatCard,
  StreamingText,
  Switch,
  SwitcherList,
  TabPanel,
  Tabs,
  Tag,
  Textarea,
  ThinkingIndicator,
  Toaster,
  Toolbar,
  Tooltip,
  TrayActionButton,
  TrayActionGrid,
  TrayHeader,
  TrayMetricTile,
  TraySessionList,
  TraySessionRow,
  TrayTrendCard,
  VoiceButton,
  copyText,
  springs,
  toast,
  useClickOutside,
  useOverlayEscape,
  useTheme,
  type AttachmentKind,
  type ChartSeries,
  type ComposerGlowMode,
  type DonutSlice,
  type HeatmapCell,
  type IconName,
  type IconWeight,
  type ReasoningOption,
  type SidebarNavGroup,
  type SpringPreset,
  type SwitcherGroup,
  type ThinkingVariant,
  type Tone,
  type VoiceButtonState,
} from "../src";

const ICON_NAMES: IconName[] = [
  "overview", "chat", "models", "engines", "logs", "settings", "search",
  "plus", "close", "chevronDown", "chevronRight", "chevronLeft", "arrowUp",
  "arrowDown", "arrowLeft", "play", "speaker", "stop", "power", "refresh",
  "copy", "check", "warning", "info", "trash", "pin", "download", "pause",
  "folder", "external", "more", "send", "image", "clock", "bolt", "shield",
  "tool", "eye", "link", "spark", "compose", "film", "chip", "globe",
  "terminal", "book", "sliders", "restore", "thermometer", "transfer",
  "pulse", "circleDashed", "dots", "filter", "slash", "heart",
  "sun", "moon", "palette", "cpu", "layers", "command", "sidebar",
  "checkCircle", "alertCircle", "sparkles",
  "brain", "database", "gauge", "microphone", "waveform", "code", "key", "lock",
  "paperclip", "fileText", "camera",
];

type DemoTab = "menubar" | "charts" | "composer" | "overview" | "layout" | "motion" | "controls" | "data" | "overlays" | "icons";

const CHART_RANGES: Record<"24h" | "7d" | "30d", { labels: string[]; series: ChartSeries[] }> = {
  "24h": {
    labels: ["00:00", "04:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"],
    series: [
      { key: "decode", label: "解码速率", data: [38, 42, 68, 124, 152, 188, 204, 176, 148, 112] },
      { key: "prefill", label: "首字延迟 (ms)", data: [148, 140, 126, 118, 132, 146, 158, 142, 130, 122] },
    ],
  },
  "7d": {
    labels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    series: [
      { key: "decode", label: "解码速率", data: [112, 138, 162, 184, 206, 142, 128] },
      { key: "prefill", label: "首字延迟 (ms)", data: [134, 128, 142, 155, 164, 120, 116] },
    ],
  },
  "30d": {
    labels: ["1日", "5日", "10日", "15日", "20日", "25日", "30日"],
    series: [
      { key: "decode", label: "解码速率", data: [84, 108, 134, 156, 172, 198, 212] },
      { key: "prefill", label: "首字延迟 (ms)", data: [172, 162, 154, 148, 142, 138, 129] },
    ],
  },
};

const BAR_LABELS = ["Qwen3 32B", "DeepSeek-R1", "Llama 3.3", "Gemma 3"];
const BAR_SERIES: ChartSeries[] = [
  { key: "prompt", label: "Prompt (K)", data: [128, 96, 164, 72], color: "var(--accent-fill)" },
  { key: "completion", label: "Completion (K)", data: [84, 112, 94, 58], color: "var(--good)" },
];

const DONUT_MEMORY: DonutSlice[] = [
  { key: "weights", label: "模型权重", value: 38.4, color: "var(--accent-fill)" },
  { key: "kv", label: "KV Cache", value: 14.2, color: "var(--good)" },
  { key: "runtime", label: "推理运行时", value: 6.8, color: "var(--warn)" },
  { key: "os", label: "系统预留", value: 8.3, color: "var(--bad)" },
];

const HEATMAP_DATA: HeatmapCell[] = Array.from({ length: 308 }, (_, idx) => {
  const wave = Math.sin(idx * 0.42) * 18 + Math.cos(idx * 0.17) * 14;
  const burst = idx % 11 === 0 ? 36 : idx % 7 === 0 ? -12 : 0;
  const val = Math.max(0, Math.round(20 + wave + burst));
  const week = Math.floor(idx / 7) + 1;
  const day = (idx % 7) + 1;
  return { label: `第${week}周 · 周${["一", "二", "三", "四", "五", "六", "日"][day - 1]}`, value: val };
});

interface TraySessionItem {
  id: string;
  phase: string;
  phaseTone: Tone;
  model: string;
  generated: string;
  speed: string;
}

const INITIAL_TRAY_SESSIONS: TraySessionItem[] = [
  {
    id: "s1",
    phase: "预填",
    phaseTone: "info",
    model: "Qwen4-35B-A3B-GSQ-RCO-GGUF--Qwen4-35B-A3B-Q4_K_M",
    generated: "已生成 0 tok",
    speed: "4.9K tok/s",
  },
];

type EffortLevel = "off" | "low" | "medium" | "high" | "max";

const REASONING_OPTIONS: Array<ReasoningOption<EffortLevel>> = [
  { value: "off", label: "关闭", description: "直接回答，最低延迟", level: 0 },
  { value: "low", label: "低", description: "轻量快速推理", level: 1 },
  { value: "medium", label: "中", description: "均衡思考深度与速度", level: 2 },
  { value: "high", label: "高", description: "适合复杂代码与分析", level: 3 },
  { value: "max", label: "极高", description: "最大化推理预算", level: 4 },
];

interface DemoAttachment {
  id: string;
  name: string;
  meta: string;
  kind: AttachmentKind;
}

const INITIAL_ATTACHMENTS: DemoAttachment[] = [
  { id: "a1", name: "architecture.png", meta: "1.4 MB", kind: "image" },
  { id: "a2", name: "engine_config.json", meta: "4.2 KB", kind: "code" },
];

type EnginePhase = "idle" | "loading" | "thinking" | "streaming" | "done" | "error";

const ENGINE_PHASES: Array<{
  key: EnginePhase;
  label: string;
  pillLabel: string;
  meta: string;
  tone: Tone;
  icon: IconName;
  tps: number;
  vram: number;
  tokens: number;
}> = [
  { key: "idle", label: "空闲", pillLabel: "引擎待命", meta: "0.0 tok/s", tone: "neutral", icon: "cpu", tps: 0, vram: 18.4, tokens: 0 },
  { key: "loading", label: "加载权重", pillLabel: "正在加载权重…", meta: "64%", tone: "info", icon: "download", tps: 0, vram: 21.8, tokens: 0 },
  { key: "thinking", label: "深度思考", pillLabel: "Reasoning…", meta: "1.4s", tone: "accent", icon: "brain", tps: 18.2, vram: 23.6, tokens: 128 },
  { key: "streaming", label: "流式输出", pillLabel: "正在生成", meta: "48.6 tok/s", tone: "good", icon: "waveform", tps: 48.6, vram: 24.4, tokens: 1024 },
  { key: "done", label: "已完成", pillLabel: "生成完成", meta: "1,284 tok", tone: "good", icon: "checkCircle", tps: 46.2, vram: 22.0, tokens: 1284 },
  { key: "error", label: "异常", pillLabel: "显存不足", meta: "OOM", tone: "bad", icon: "alertCircle", tps: 0, vram: 63.8, tokens: 342 },
];

const SPRING_META: Array<{
  key: SpringPreset;
  spec: string;
  desc: string;
}> = [
  { key: "tactile", spec: "560 / 34 / 0.7", desc: "按钮按压与磁吸回弹" },
  { key: "snappy", spec: "520 / 32 / 0.8", desc: "开关、徽章、状态切换" },
  { key: "smooth", spec: "420 / 34 / 0.9", desc: "Tabs、Segmented 滑动指示器" },
  { key: "popover", spec: "480 / 32 / 0.75", desc: "菜单、Tooltip、Toast 弹层" },
  { key: "gentle", spec: "320 / 30 / 0.95", desc: "Modal、Drawer、卡片入场" },
  { key: "bouncy", spec: "460 / 22 / 0.7", desc: "复制成功、点赞等点缀回弹" },
];

const INITIAL_QUEUE = [
  { id: "q1", title: "Qwen3 32B · 长文档摘要", meta: "48.6 tok/s", tone: "good" as Tone },
  { id: "q2", title: "DeepSeek-R1 · 代码审查", meta: "推理中", tone: "accent" as Tone },
  { id: "q3", title: "BGE-M3 · 向量索引构建", meta: "排队中", tone: "info" as Tone },
  { id: "q4", title: "Whisper-Large · 会议转写", meta: "已完成", tone: "neutral" as Tone },
];

const STREAM_SAMPLE =
  "Midou v0.2 采用真实物理弹簧系统驱动微交互，结合多主题 CSS 变量与 Phosphor 双色图标，在本地 AI 引擎（如 Apple Silicon Metal 推理）下保持 120Hz 顺滑手感与清晰层次。";

const MODEL_PRESETS = {
  qwen3: { name: "Qwen3 32B", quant: "4-bit MLX", weights: 18.4, kv: 3.6, runtime: 1.8, baseTps: 46.2 },
  deepseek: { name: "DeepSeek-R1 70B", quant: "Q4_K_M", weights: 39.2, kv: 5.4, runtime: 2.3, baseTps: 24.8 },
  llama: { name: "Llama 3.3 8B", quant: "8-bit MLX", weights: 8.5, kv: 1.9, runtime: 1.1, baseTps: 94.5 },
} as const;

type ModelKey = keyof typeof MODEL_PRESETS;

function DemoInner() {
  const {
    accent,
    setAccent,
    resolvedMode,
    setMode,
    reducedMotion,
    setReducedMotion,
    iconWeight,
    setIconWeight,
  } = useTheme();
  const [tab, setTab] = useState<DemoTab>("menubar");
  const [model, setModel] = useState<ModelKey>("qwen3");
  const [streaming, setStreaming] = useState(true);
  const [thinkMode, setThinkMode] = useState<ThinkingVariant>("orbital");
  const [tpsSeries, setTpsSeries] = useState<number[]>([
    38, 42, 41, 45, 44, 47, 46, 48, 45, 47, 49, 46,
  ]);
  const [latencySeries, setLatencySeries] = useState<number[]>([
    182, 168, 174, 159, 161, 152, 149, 155, 148, 144, 142, 146,
  ]);

  const [modalOpen, setModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const menuRef = useClickOutside<HTMLDivElement>(closeMenu);
  useOverlayEscape(menuOpen, closeMenu);
  const [switchOn, setSwitchOn] = useState(true);
  const [checked, setChecked] = useState(true);
  const [seg, setSeg] = useState<"day" | "week" | "month">("day");
  const [segAccent, setSegAccent] = useState<"auto" | "metal" | "cpu">("metal");
  const [selectValue, setSelectValue] = useState<"qwen" | "deepseek" | "llama">("qwen");
  const [temperature, setTemperature] = useState(0.72);
  const [topP, setTopP] = useState(0.9);
  const [search, setSearch] = useState("midou");
  const [iconQuery, setIconQuery] = useState("");
  const [collapsibleOpen, setCollapsibleOpen] = useState(true);
  const [progress, setProgress] = useState(0.64);
  const [isLoadingBtn, setIsLoadingBtn] = useState(false);
  const [errorField, setErrorField] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<"fast" | "balanced" | "quality">("balanced");
  const [calloutOpen, setCalloutOpen] = useState(true);
  const [shellCollapsed, setShellCollapsed] = useState(false);
  const [shellInspectorOpen, setShellInspectorOpen] = useState(true);
  const [shellNav, setShellNav] = useState("overview");
  const [phase, setPhase] = useState<EnginePhase>("streaming");
  const [autoPhase, setAutoPhase] = useState(false);
  const [springOn, setSpringOn] = useState<Record<SpringPreset, boolean>>({
    tactile: false,
    snappy: false,
    smooth: false,
    popover: false,
    gentle: false,
    bouncy: false,
  });
  const [tiltEnabled, setTiltEnabled] = useState(true);
  const [glowActive, setGlowActive] = useState(true);
  const [queue, setQueue] = useState(INITIAL_QUEUE);
  const [queueSeed, setQueueSeed] = useState(0);
  const [streamSeed, setStreamSeed] = useState(0);
  const [revealSeed, setRevealSeed] = useState(0);
  const [queueSeq, setQueueSeq] = useState(5);

  // MIMI / MINA 对话输入演示状态
  const [prompt, setPrompt] = useState("分析当前本地推理引擎的 KV Cache 占用，并给出量化建议");
  const [composerStreaming, setComposerStreaming] = useState(false);
  const [composerGlow, setComposerGlow] = useState<ComposerGlowMode>("always");
  const [attachOpen, setAttachOpen] = useState(false);
  const [modelPopoverOpen, setModelPopoverOpen] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceButtonState>("idle");
  const [voiceSecs, setVoiceSecs] = useState(0);
  const [effort, setEffort] = useState<EffortLevel>("max");
  const [webSearch, setWebSearch] = useState(false);
  const [mcpTools, setMcpTools] = useState(true);
  const [attachments, setAttachments] = useState<DemoAttachment[]>(INITIAL_ATTACHMENTS);
  const [attachSeq, setAttachSeq] = useState(3);
  const [lastReply, setLastReply] = useState<string>("");

  // 菜单栏弹窗（Splash / 咪咪）与图表状态
  const [trayOpen, setTrayOpen] = useState(true);
  const [trayRunning, setTrayRunning] = useState(true);
  const [trayCopied, setTrayCopied] = useState(false);
  const [trayHighLoad, setTrayHighLoad] = useState(false);
  const [trayWave, setTrayWave] = useState<number[]>([
    0, 0, 24, 96, 62, 110, 44, 152, 168, 92, 172, 184, 192, 198, 204, 110, 146, 84, 198, 212, 194, 112, 164, 204,
  ]);
  const [traySessions, setTraySessions] = useState<TraySessionItem[]>(INITIAL_TRAY_SESSIONS);
  const [traySeq, setTraySeq] = useState(2);

  const [chartRange, setChartRange] = useState<"24h" | "7d" | "30d">("24h");
  const [barStacked, setBarStacked] = useState(false);
  const [gaugePeak, setGaugePeak] = useState(false);

  useEffect(() => {
    if (!trayRunning) return;
    const timer = window.setInterval(() => {
      setTrayWave((prev) => {
        const base = trayHighLoad ? 248 : 186;
        const next = Math.max(40, Math.round(base + (Math.random() - 0.45) * 90));
        return [...prev.slice(1), next];
      });
    }, 1400);
    return () => window.clearInterval(timer);
  }, [trayRunning, trayHighLoad]);

  const closeAttach = useCallback(() => setAttachOpen(false), []);
  const attachRef = useClickOutside<HTMLDivElement>(closeAttach);
  useOverlayEscape(attachOpen, closeAttach);

  const closeModelPopover = useCallback(() => setModelPopoverOpen(false), []);
  const modelPopoverRef = useClickOutside<HTMLDivElement>(closeModelPopover);
  useOverlayEscape(modelPopoverOpen, closeModelPopover);

  useEffect(() => {
    if (voiceState !== "listening") {
      setVoiceSecs(0);
      return;
    }
    const timer = window.setInterval(() => setVoiceSecs((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [voiceState]);

  const handleSendComposer = () => {
    if (composerStreaming) {
      setComposerStreaming(false);
      toast.info("已停止生成");
      return;
    }
    if (!prompt.trim() && attachments.length === 0) return;
    const sentText = prompt.trim();
    setComposerStreaming(true);
    setLastReply(
      `已收到「${sentText || "附件内容"}」，正在使用 ${activeModel.name}（推理强度：${REASONING_OPTIONS.find((o) => o.value === effort)?.label}）分析并生成优化建议…`,
    );
    toast.accent("已发送指令", `${activeModel.name} 开始流式生成`);
    window.setTimeout(() => {
      setComposerStreaming(false);
    }, 3200);
  };

  const addDemoAttachment = (name: string, meta: string, kind: AttachmentKind) => {
    const id = `a${attachSeq}`;
    setAttachSeq((n) => n + 1);
    setAttachments((prev) => [...prev, { id, name, meta, kind }]);
    setAttachOpen(false);
    toast.success("已添加附件", name);
  };

  const activePhase =
    ENGINE_PHASES.find((p) => p.key === phase) ?? ENGINE_PHASES[0];

  useEffect(() => {
    if (!autoPhase) return;
    const timer = window.setInterval(() => {
      setPhase((prev) => {
        const idx = ENGINE_PHASES.findIndex((p) => p.key === prev);
        return ENGINE_PHASES[(idx + 1) % ENGINE_PHASES.length].key;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [autoPhase]);

  const fireAllSprings = () => {
    setSpringOn((prev) => {
      const next = !prev.smooth;
      return {
        tactile: next,
        snappy: next,
        smooth: next,
        popover: next,
        gentle: next,
        bouncy: next,
      };
    });
  };

  const activeModel = MODEL_PRESETS[model];
  const currentTps = tpsSeries[tpsSeries.length - 1];

  useEffect(() => {
    if (!streaming) return;
    const timer = window.setInterval(() => {
      setTpsSeries((prev) => {
        const jitter = (Math.random() - 0.48) * 4.5;
        const next = Math.max(8, activeModel.baseTps + jitter);
        return [...prev.slice(1), Number(next.toFixed(1))];
      });
      setLatencySeries((prev) => {
        const base = model === "deepseek" ? 240 : model === "llama" ? 82 : 148;
        const next = Math.max(40, base + (Math.random() - 0.5) * 24);
        return [...prev.slice(1), Math.round(next)];
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [streaming, model, activeModel.baseTps]);

  const switcherGroups: SwitcherGroup[] = [
    {
      key: "local",
      name: "本地引擎",
      icon: <Icon name="cpu" size={12} />,
      badge: "Metal",
      rows: [
        {
          key: "qwen3",
          label: "Qwen3 32B",
          meta: <Tag>4-bit</Tag>,
          selected: model === "qwen3",
          onSelect: () => {
            setModel("qwen3");
            toast.accent("已切换至 Qwen3 32B", "Metal 统一内存 · 18.4 GB");
          },
        },
        {
          key: "deepseek",
          label: "DeepSeek-R1 70B",
          meta: <Tag>Q4_K_M</Tag>,
          selected: model === "deepseek",
          onSelect: () => {
            setModel("deepseek");
            toast.info("已切换至 DeepSeek-R1 70B", "高显存占用模式已激活");
          },
        },
        {
          key: "llama",
          label: "Llama 3.3 8B",
          meta: <Tag>8-bit</Tag>,
          selected: model === "llama",
          onSelect: () => {
            setModel("llama");
            toast.success("已切换至 Llama 3.3 8B", "超低延迟响应 · ~95 tok/s");
          },
        },
      ],
    },
    {
      key: "remote",
      name: "远程端点",
      icon: <Icon name="globe" size={12} />,
      rows: [
        {
          key: "offline",
          label: "备用推理节点（离线）",
          disabled: true,
          onSelect: () => {},
        },
      ],
    },
  ];

  const shellGroups: SidebarNavGroup[] = [
    {
      key: "workspace",
      title: "工作区",
      items: [
        { key: "overview", label: "总览仪表盘", icon: "overview", dotTone: "good" },
        { key: "chat", label: "本地对话", icon: "chat", badge: 3 },
        { key: "models", label: "模型库", icon: "models", badge: 12 },
      ],
    },
    {
      key: "system",
      title: "引擎与系统",
      items: [
        { key: "engines", label: "推理引擎", icon: "engines" },
        { key: "logs", label: "运行日志", icon: "logs" },
        { key: "settings", label: "偏好设置", icon: "settings" },
      ],
    },
  ];

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return ICON_NAMES;
    return ICON_NAMES.filter((name) => name.toLowerCase().includes(q));
  }, [iconQuery]);

  return (
    <div className="demo-shell">
      <header className="demo-topbar">
        <div className="demo-topbar-inner">
          <div className="demo-brand">
            <span className="demo-brand-mark" aria-hidden="true">
              <Icon name="sparkles" size={16} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="demo-brand-title">midou</span>
                <Pill tone="accent" className="!h-[18px] !px-2 !text-[10px]">
                  v0.2.0
                </Pill>
              </div>
              <div className="demo-brand-sub">多主题 · 物理弹簧动效 · 本地 AI 引擎 UI 库</div>
            </div>
          </div>

          <div className="demo-topbar-controls">
            <AccentPicker size="sm" />
            <span className="demo-divider-v" aria-hidden="true" />
            <Tooltip content={reducedMotion ? "恢复物理动效" : "减弱动效"} side="bottom">
              <IconButton
                size="iconSm"
                variant={reducedMotion ? "soft" : "ghost"}
                icon="pulse"
                label={reducedMotion ? "恢复动效" : "减弱动效"}
                onClick={() => {
                  const next = !reducedMotion;
                  setReducedMotion(next);
                  toast.info(next ? "已启用减弱动效" : "已恢复完整弹簧动效");
                }}
              />
            </Tooltip>
            <Tooltip content={resolvedMode === "dark" ? "切换日间模式" : "切换夜间模式"} side="bottom">
              <Button
                size="sm"
                variant="secondary"
                icon={resolvedMode === "dark" ? "sun" : "moon"}
                onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
              >
                {resolvedMode === "dark" ? "日间" : "夜间"}
              </Button>
            </Tooltip>
          </div>
        </div>
      </header>

      <main className="demo-main">
        {/* ——— 顶部实时本地 AI 工作台 ——— */}
        <section className="demo-hero">
          <Card padding="lg" className="demo-stack" style={{ justifyContent: "space-between", gap: 20 }}>
            <div>
              <div className="demo-flex">
                <Pill tone={streaming ? "good" : "neutral"} dot pulse={streaming}>
                  {streaming ? "引擎推理中" : "引擎空闲"}
                </Pill>
                <Tag>{activeModel.quant}</Tag>
                <Tag>{activeModel.name}</Tag>
              </div>
              <h1 className="demo-hero-title">为本地 AI 打造的精密交互组件</h1>
              <p className="demo-hero-desc">
                支持 7 套可实时切换的主题强调色与双模式中性表面系统，由 Motion 真实弹簧物理驱动，
                兼顾极速桌面体验与优雅细腻的微交互。
              </p>
            </div>

            <div className="demo-flex">
              <Button
                variant="primary"
                icon={streaming ? "pause" : "play"}
                onClick={() => {
                  setStreaming((prev) => !prev);
                  toast.accent(
                    streaming ? "已暂停遥测采样" : "已恢复实时推理遥测",
                    activeModel.name,
                  );
                }}
              >
                {streaming ? "暂停采样" : "继续采样"}
              </Button>
              <Button
                variant="soft"
                icon="sparkles"
                onClick={() =>
                  toast({
                    title: "模型权重已预热",
                    description: `${activeModel.name} KV Cache 准备就绪`,
                    tone: "accent",
                    action: { label: "查看详情", onClick: () => setTab("data") },
                  })
                }
              >
                触发 Toast
              </Button>
              <Button variant="secondary" icon="layers" onClick={() => setModalOpen(true)}>
                打开 Modal
              </Button>
            </div>
          </Card>

          <Card padding="md" className="demo-stack" style={{ justifyContent: "space-between", gap: 16 }}>
            <div className="demo-metrics-row">
              <Metric
                label="解码吞吐"
                value={currentTps.toFixed(1)}
                unit="tok/s"
                live={streaming}
                delta="+6.2%"
                sparkline={<Sparkline data={tpsSeries} width={72} height={24} live={streaming} />}
              />
              <Metric
                label="首字延迟"
                value={String(latencySeries[latencySeries.length - 1])}
                unit="ms"
                deltaTone="neutral"
                sparkline={
                  <Sparkline
                    data={latencySeries}
                    width={72}
                    height={24}
                    color="var(--info)"
                    live={streaming}
                  />
                }
              />
            </div>

            <ResourceMeter
              label="统一内存占用 (Apple Silicon)"
              total={64}
              unit="GB"
              segments={[
                { key: "weights", label: "模型权重", value: activeModel.weights, color: "var(--accent-fill)" },
                { key: "kv", label: "KV Cache", value: activeModel.kv, color: "var(--info)" },
                { key: "runtime", label: "运行时", value: activeModel.runtime, color: "var(--good)" },
              ]}
            />

            <div className="demo-row-between" style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
              <ThinkingIndicator
                variant={thinkMode}
                active={streaming}
                label={streaming ? "深度推理中…" : "等待输入"}
                meta={`${(activeModel.weights + activeModel.kv).toFixed(1)} GB`}
              />
              <Segmented
                size="sm"
                value={thinkMode}
                onChange={setThinkMode}
                options={[
                  { value: "orbital", label: "轨道" },
                  { value: "wave", label: "声波" },
                  { value: "shimmer", label: "流光" },
                ]}
              />
            </div>
          </Card>
        </section>

        {/* ——— 导航 Tabs ——— */}
        <div className="demo-tabs-bar">
          <Tabs<DemoTab>
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "menubar", label: "菜单栏", icon: "cpu", badge: "新" },
              { value: "charts", label: "数据图表", icon: "gauge", badge: "新" },
              { value: "composer", label: "对话输入", icon: "chat" },
              { value: "overview", label: "多主题", icon: "palette", badge: 7 },
              { value: "layout", label: "卡片布局", icon: "sidebar" },
              { value: "motion", label: "动画交互", icon: "sparkles" },
              { value: "controls", label: "按钮表单", icon: "sliders" },
              { value: "data", label: "AI 展示", icon: "brain" },
              { value: "overlays", label: "浮层反馈", icon: "layers" },
              { value: "icons", label: "图标库", icon: "overview", badge: ICON_NAMES.length },
            ]}
          />
        </div>

        <TabPanel activeKey={tab}>
          {tab === "menubar" ? (
            <div className="demo-section demo-stack" style={{ gap: 20 }}>
              <SectionHeader
                title="macOS 菜单栏弹窗（Splash / 咪咪量身重构）"
                detail="重构统一操作网格（解决孤立「退出」按钮）、清晰 MiniRing 留白（95% 不再贴环）、实时解码波形与可交互活跃会话列表。"
              />
              <div className="demo-menubar-layout">
                <div className="demo-macos-stage">
                  <div className="demo-macos-bar">
                    <span className="inline-flex items-center gap-2">
                      <Icon name="command" size={12} />
                      <span>macOS Menu Bar 模拟</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-open={trayOpen}
                        className="demo-tray-trigger"
                        onClick={() => setTrayOpen((prev) => !prev)}
                      >
                        <PulseDot size={5} color={trayRunning ? "var(--good)" : "var(--ink3)"} active={trayRunning} />
                        <span className="num font-mono text-[10.5px]">
                          {trayRunning ? `${trayWave[trayWave.length - 1]} tok/s` : "已停止"}
                        </span>
                      </button>
                      <span className="num text-[11px] text-ink3">18:16</span>
                    </div>
                  </div>

                  <MenuBarPanel open={trayOpen} width={376} caret>
                    <TrayHeader
                      brand={
                        <span className="demo-splash-mark">
                          <Icon name="sparkles" size={18} />
                        </span>
                      }
                      title="Splash"
                      status={trayRunning ? "运行中" : "已停止"}
                      statusTone={trayRunning ? "good" : "neutral"}
                      subtitle="Qwen4-35B-A3B-GSQ-RCO-GGUF--Qwen4-35B-A3B-Q4_K_M"
                    />

                    <TrayActionGrid cols={2}>
                      <TrayActionButton
                        icon="external"
                        label="显示 咪咪"
                        variant="accent"
                        onClick={() => toast.accent("已唤起 咪咪 主窗口")}
                      />
                      <TrayActionButton
                        icon={trayRunning ? "stop" : "play"}
                        label={trayRunning ? "停止引擎" : "启动引擎"}
                        onClick={() => {
                          setTrayRunning((prev) => !prev);
                          toast.info(trayRunning ? "已停止 Splash 引擎" : "Splash 引擎已启动");
                        }}
                      />
                      <TrayActionButton
                        icon={trayCopied ? "check" : "copy"}
                        label={trayCopied ? "已复制地址" : "复制网关地址"}
                        active={trayCopied}
                        onClick={async () => {
                          await copyText("http://127.0.0.1:8080/v1");
                          setTrayCopied(true);
                          toast.success("已复制网关地址", "http://127.0.0.1:8080/v1");
                          window.setTimeout(() => setTrayCopied(false), 1600);
                        }}
                      />
                      <TrayActionButton
                        icon="power"
                        label="退出"
                        variant="danger"
                        onClick={() => {
                          setTrayOpen(false);
                          toast.warning("已收起菜单栏弹窗", "点击右上角状态栏可重新打开");
                        }}
                      />
                    </TrayActionGrid>

                    <TrayTrendCard
                      icon="pulse"
                      title="解码速率"
                      badge={trayRunning ? "实时" : "离线"}
                      live={trayRunning}
                      value={trayRunning ? trayWave[trayWave.length - 1] : 0}
                      unit="tok/s"
                      data={trayRunning ? trayWave : trayWave.map(() => 0)}
                    />

                    <Grid cols={2} gap="sm">
                      <TrayMetricTile
                        icon="bolt"
                        title="预填充速率"
                        badge={trayRunning ? "待处理" : undefined}
                        value={trayRunning ? "4.9K" : "0"}
                        unit="tok/s"
                        detail={trayRunning ? "队列 2 个任务" : "引擎空闲"}
                      />
                      <TrayMetricTile
                        icon="book"
                        title="上下文占用"
                        value="37.2K"
                        unit="/ 1M"
                        detail="当前会话窗口"
                        ring={{ value: trayHighLoad ? 78 : 4, tone: "auto" }}
                      />
                      <TrayMetricTile
                        icon="chip"
                        title="内存占用"
                        value={trayHighLoad ? "118.4" : "67.7"}
                        unit="GB"
                        detail="引擎占用 21.2 GB"
                        ring={{ value: trayHighLoad ? 92 : 53, tone: "auto" }}
                      />
                      <TrayMetricTile
                        icon="spark"
                        title="KV 缓存"
                        value={trayHighLoad ? "68%" : "95%"}
                        detail="实时命中率"
                        ring={{ value: trayHighLoad ? 68 : 95, tone: trayHighLoad ? "warn" : "accent" }}
                      />
                    </Grid>

                    <TraySessionList
                      title="活跃会话"
                      countLabel={traySessions.length > 0 ? `${traySessions.length} 个进行中` : undefined}
                      emptyLabel="当前无活跃推理会话"
                    >
                      {traySessions.map((sess) => (
                        <TraySessionRow
                          key={sess.id}
                          phase={sess.phase}
                          phaseTone={sess.phaseTone}
                          model={sess.model}
                          metaLeft={sess.generated}
                          metaRight={sess.speed}
                          active={trayRunning}
                          onStop={() => {
                            setTraySessions((prev) => prev.filter((item) => item.id !== sess.id));
                            toast.info("已中止会话");
                          }}
                        />
                      ))}
                    </TraySessionList>
                  </MenuBarPanel>
                </div>

                <Card padding="md" className="demo-stack">
                  <SectionHeader
                    title="交互控制面板"
                    detail="实时切换状态，检验弹窗与阈值变色效果。"
                  />
                  <div className="demo-stack-sm">
                    <Row title="弹出 / 收起浮窗" detail="点击模拟菜单栏图标也可切换">
                      <Switch checked={trayOpen} onChange={setTrayOpen} label="显示菜单栏浮窗" />
                    </Row>
                    <Row title="引擎运行状态" detail="实时波形与会话脉冲联动">
                      <Switch checked={trayRunning} onChange={setTrayRunning} label="引擎运行状态" />
                    </Row>
                    <Row title="模拟高负载告警" detail="观察 MiniRing 自动切换琥珀/红色">
                      <Switch checked={trayHighLoad} onChange={setTrayHighLoad} label="高负载告警" />
                    </Row>
                  </div>
                  <Divider label="会话操作" />
                  <div className="demo-flex">
                    <Button
                      size="sm"
                      variant="primary"
                      icon="plus"
                      onClick={() => {
                        const id = `s${traySeq}`;
                        setTraySeq((n) => n + 1);
                        setTraySessions((prev) => [
                          {
                            id,
                            phase: traySeq % 2 === 0 ? "生成" : "预填",
                            phaseTone: traySeq % 2 === 0 ? "good" : "info",
                            model: traySeq % 2 === 0 ? "DeepSeek-R1-70B-Q4_K_M" : "Qwen3-32B-MLX-4bit",
                            generated: `已生成 ${traySeq * 128} tok`,
                            speed: traySeq % 2 === 0 ? "48.2 tok/s" : "3.6K tok/s",
                          },
                          ...prev,
                        ]);
                      }}
                    >
                      新增模拟会话
                    </Button>
                    <Button
                      size="sm"
                      variant="soft"
                      icon="layers"
                      onClick={() => {
                        const batch: TraySessionItem[] = Array.from({ length: 5 }, (_, i) => {
                          const num = traySeq + i;
                          const isGen = num % 2 === 0;
                          return {
                            id: `s${num}`,
                            phase: isGen ? "生成" : "预填",
                            phaseTone: isGen ? "good" : "info",
                            model: isGen ? `DeepSeek-R1-70B-Q4 #${num}` : `Qwen3-32B-MLX #${num}`,
                            generated: `已生成 ${num * 96} tok`,
                            speed: isGen ? `${(42 + (num % 7) * 3.1).toFixed(1)} tok/s` : `${(3.2 + (num % 5) * 0.4).toFixed(1)}K tok/s`,
                          };
                        });
                        setTraySeq((n) => n + 5);
                        setTraySessions((prev) => [...batch, ...prev]);
                        toast.info("已批量添加 5 个会话", "超出 3 个默认折叠并支持内部滚动");
                      }}
                    >
                      批量 +5 会话
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setTraySessions(INITIAL_TRAY_SESSIONS)}
                    >
                      重置会话
                    </Button>
                  </div>
                  <Divider label="设计亮点" />
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, lineHeight: 1.75, color: "var(--ink2)" }}>
                    <li>4 枚操作按钮统一触感容器，修复原图孤立「退出」按钮。</li>
                    <li><code className="font-mono text-[11px] text-ink">MiniRing</code> 留足内圈间隙，95% / 100% 均不再贴边。</li>
                    <li><code className="font-mono text-[11px] text-ink">TrayHeader</code> / <code className="font-mono text-[11px] text-ink">TraySessionRow</code> 内建 <code className="font-mono text-[11px] text-ink">MarqueeText</code> 悬浮滚动长模型名。</li>
                    <li>所有色值自动跟随当前主题与明暗模式。</li>
                  </ul>
                </Card>
              </div>
            </div>
          ) : null}

          {tab === "charts" ? (
            <div className="demo-section demo-stack" style={{ gap: 20 }}>
              <SectionHeader
                title="数据图表套件（零额外依赖 · 多主题自适应）"
                detail="全部图表使用 ResizeObserver 像素级对齐 SVG 与 Motion 弹簧动画，切换顶部主题色立即同步。"
              />

              <Card padding="md">
                <SectionHeader
                  title="多系列趋势面积图 (AreaChart)"
                  detail="点击图例可显示/隐藏单个系列；鼠标悬浮显示十字准线与毛砂读数卡。"
                  actions={
                    <Segmented<"24h" | "7d" | "30d">
                      size="sm"
                      value={chartRange}
                      onChange={setChartRange}
                      options={[
                        { value: "24h", label: "24小时" },
                        { value: "7d", label: "7天" },
                        { value: "30d", label: "30天" },
                      ]}
                    />
                  }
                />
                <AreaChart
                  labels={CHART_RANGES[chartRange].labels}
                  series={CHART_RANGES[chartRange].series}
                  height={230}
                />
              </Card>

              <Grid cols={2} gap="md" className="demo-responsive-grid-2">
                <Card padding="md">
                  <SectionHeader
                    title="分组 / 堆叠柱状图 (BarChart)"
                    detail="对比各本地模型的 Prompt 与 Completion 消耗。"
                    actions={
                      <Segmented<"group" | "stack">
                        size="sm"
                        value={barStacked ? "stack" : "group"}
                        onChange={(v) => setBarStacked(v === "stack")}
                        options={[
                          { value: "group", label: "分组" },
                          { value: "stack", label: "堆叠" },
                        ]}
                      />
                    }
                  />
                  <BarChart
                    labels={BAR_LABELS}
                    series={BAR_SERIES}
                    stacked={barStacked}
                    height={220}
                    unit="K"
                  />
                </Card>

                <Card padding="md">
                  <SectionHeader
                    title="交互式环形分布图 (DonutChart)"
                    detail="悬浮环段或图例行，中心读数实时平滑切换。"
                  />
                  <DonutChart
                    data={DONUT_MEMORY}
                    size={168}
                    thickness={18}
                    unit="GB"
                    centerLabel="已分配内存"
                    centerValue="67.7 GB"
                  />
                </Card>
              </Grid>

              <Card padding="md" className="demo-stack">
                <SectionHeader
                  title="硬件仪表盘 (RadialGauge) 与紧凑进度环 (MiniRing)"
                  detail="auto 模式在 ≥75% 自动转琥珀警示、≥90% 自动转红色告警。"
                  actions={
                    <Button
                      size="xs"
                      variant={gaugePeak ? "danger" : "soft"}
                      icon="bolt"
                      onClick={() => setGaugePeak((prev) => !prev)}
                    >
                      {gaugePeak ? "恢复常态" : "模拟负载峰值"}
                    </Button>
                  }
                />
                <div className="demo-flex" style={{ justifyContent: "space-around", gap: 24, padding: "6px 0" }}>
                  <RadialGauge value={gaugePeak ? 94 : 62} label="GPU 负载" arc="ring" />
                  <RadialGauge value={gaugePeak ? 82 : 38} label="上下文窗口" arc="ring" />
                  <RadialGauge value={gaugePeak ? 88 : 54} max={100} unit="°C" label="芯片温度" arc="semi" />
                  <div className="demo-stack-sm" style={{ alignItems: "center" }}>
                    <div className="demo-flex" style={{ gap: 12 }}>
                      <MiniRing value={4} />
                      <MiniRing value={gaugePeak ? 92 : 53} />
                      <MiniRing value={95} tone="accent" />
                      <MiniRing value={gaugePeak ? 78 : 98} tone="good" />
                    </div>
                    <span className="text-[11px] font-medium text-ink3">MiniRing · 44px</span>
                  </div>
                </div>
              </Card>

              <Card padding="md">
                <SectionHeader
                  title="推理活跃热力图 (HeatmapChart)"
                  detail="近 44 周本地模型调用频次分布，色阶自动跟随当前主题色。"
                />
                <HeatmapChart data={HEATMAP_DATA} rows={7} cellSize={16} gap={5} unit="次" />
              </Card>
            </div>
          ) : null}

          {tab === "composer" ? (
            <div className="demo-section demo-stack" style={{ gap: 24 }}>
              <div>
                <SectionHeader
                  title="MIMI / MINA 对话输入框（复用 GlowFrame · 无阴影扁平风）"
                  detail="直接复用动画系统的 GlowFrame 流光描边（无外部阴影），支持常驻 / 聚焦 / 仅生成 / 关闭四种模式，向上弹出菜单不被裁剪。"
                  actions={
                    <Segmented<ComposerGlowMode>
                      size="sm"
                      value={composerGlow}
                      onChange={setComposerGlow}
                      options={[
                        { value: "always", label: "常驻流光" },
                        { value: "active", label: "聚焦流光" },
                        { value: "streaming", label: "仅生成" },
                        { value: "off", label: "关闭" },
                      ]}
                    />
                  }
                />

                {lastReply ? (
                  <Card variant="well" padding="sm" style={{ marginBottom: 14 }}>
                    <div className="demo-row-between" style={{ marginBottom: 6 }}>
                      <div className="flex items-center gap-2">
                        <Pill tone={composerStreaming ? "accent" : "good"} dot pulse={composerStreaming} className="!h-[18px] !px-2 !text-[10px]">
                          {composerStreaming ? "正在流式输出" : "本轮响应完成"}
                        </Pill>
                        <Tag>{activeModel.name}</Tag>
                      </div>
                      <Button size="xs" variant="ghost" onClick={() => setLastReply("")}>
                        清空
                      </Button>
                    </div>
                    <StreamingText text={lastReply} active={composerStreaming} speedMs={24} className="text-[12.5px] leading-6 text-ink" />
                  </Card>
                ) : null}

                {/* 给上方弹出菜单留出呼吸空间 */}
                <div style={{ paddingTop: 12 }}>
                  <Composer
                    streaming={composerStreaming}
                    glow={composerGlow}
                    attachments={
                      attachments.length > 0 ? (
                        <AnimatePresence initial={false}>
                          {attachments.map((att) => (
                            <AttachmentChip
                              key={att.id}
                              name={att.name}
                              meta={att.meta}
                              kind={att.kind}
                              onRemove={() =>
                                setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                              }
                            />
                          ))}
                        </AnimatePresence>
                      ) : null
                    }
                    left={
                      <>
                        <div ref={attachRef} style={{ position: "relative" }}>
                          <AttachButton
                            open={attachOpen}
                            count={attachments.length}
                            tooltip="添加附件"
                            onClick={() => setAttachOpen((prev) => !prev)}
                          />
                          <Popover
                            open={attachOpen}
                            direction="up"
                            className="absolute bottom-[calc(100%+8px)] left-0 z-40 w-[210px]"
                          >
                            <MenuLabel>添加上下文</MenuLabel>
                            <MenuItem
                              icon="image"
                              label="上传图片"
                              shortcut="⌘U"
                              onClick={() => addDemoAttachment("screenshot.png", "860 KB", "image")}
                            />
                            <MenuItem
                              icon="fileText"
                              label="添加文档"
                              onClick={() => addDemoAttachment("notes.md", "18 KB", "file")}
                            />
                            <MenuItem
                              icon="code"
                              label="代码片段"
                              onClick={() => addDemoAttachment("runner.rs", "6.4 KB", "code")}
                            />
                            <MenuDivider />
                            <MenuItem
                              icon="camera"
                              label="屏幕截图"
                              onClick={() => addDemoAttachment("capture.png", "1.1 MB", "image")}
                            />
                          </Popover>
                        </div>

                        <ComposerToggle
                          icon="globe"
                          label="联网"
                          active={webSearch}
                          onChange={setWebSearch}
                        />
                        <ComposerToggle
                          icon="tool"
                          label="MCP"
                          badge={3}
                          active={mcpTools}
                          onChange={setMcpTools}
                        />
                      </>
                    }
                    right={
                      <>
                        <div ref={modelPopoverRef} style={{ position: "relative" }}>
                          <ModelTrigger
                            name={
                              model === "qwen3"
                                ? "ISTA-DASLab/Qwen4-35B-A3B-Q4"
                                : model === "deepseek"
                                  ? "DeepSeek-R1-70B-Q4_K_M"
                                  : "Llama-3.3-8B-Instruct-8bit"
                            }
                            status={composerStreaming ? "loading" : "ready"}
                            open={modelPopoverOpen}
                            maxWidth={195}
                            onClick={() => setModelPopoverOpen((prev) => !prev)}
                          />
                          <Popover
                            open={modelPopoverOpen}
                            direction="up"
                            className="absolute bottom-[calc(100%+8px)] right-0 z-40 w-[280px] p-1.5"
                          >
                            <SwitcherList
                              label="选择模型"
                              groups={switcherGroups.map((g) => ({
                                ...g,
                                rows: g.rows.map((r) => ({
                                  ...r,
                                  onSelect: () => {
                                    r.onSelect();
                                    closeModelPopover();
                                  },
                                })),
                              }))}
                            />
                          </Popover>
                        </div>

                        <ReasoningPicker
                          value={effort}
                          options={REASONING_OPTIONS}
                          onChange={setEffort}
                          direction="up"
                        />

                        <VoiceButton
                          state={voiceState}
                          duration={`0:${String(voiceSecs).padStart(2, "0")}`}
                          onClick={() => {
                            if (voiceState === "idle") {
                              setVoiceState("listening");
                              toast.info("开始语音聆听", "再次点击结束录音");
                            } else {
                              setVoiceState("idle");
                              toast.success("已结束语音输入");
                            }
                          }}
                        />

                        <SendButton
                          state={
                            composerStreaming
                              ? "streaming"
                              : prompt.trim() || attachments.length > 0
                                ? "ready"
                                : "idle"
                          }
                          tooltip={composerStreaming ? "停止生成" : "发送消息"}
                          shortcut="↵"
                          onClick={handleSendComposer}
                        />
                      </>
                    }
                  >
                    <textarea
                      rows={2}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                          e.preventDefault();
                          handleSendComposer();
                        }
                      }}
                      placeholder="向本地模型提问，或拖入文件 / 图片…"
                      className="demo-composer-textarea"
                    />
                  </Composer>
                </div>
              </div>

              {/* 状态拆解与尺寸矩阵 */}
              <Grid cols={2} gap="md" className="demo-responsive-grid-2">
                <Card padding="md" className="demo-stack">
                  <SectionHeader
                    title="SendButton 发送 / 停止按钮"
                    detail="圆形与胶囊两种形态，完整覆盖 idle / ready / streaming / loading 四态。"
                  />
                  <div>
                    <div className="demo-label">圆形（Circle）· 状态对比</div>
                    <div className="demo-flex" style={{ gap: 14 }}>
                      <SendButton state="idle" />
                      <SendButton state="ready" tooltip="发送" shortcut="↵" />
                      <SendButton state="streaming" tooltip="停止" />
                      <SendButton state="loading" />
                    </div>
                  </div>
                  <div>
                    <div className="demo-label">尺寸层级（sm 30 / md 34 / lg 38）</div>
                    <div className="demo-flex" style={{ gap: 14 }}>
                      <SendButton size="sm" state="ready" />
                      <SendButton size="md" state="ready" />
                      <SendButton size="lg" state="ready" />
                      <SendButton shape="pill" size="md" state="ready" label="发送" />
                      <SendButton shape="pill" size="md" state="streaming" stopLabel="停止" />
                    </div>
                  </div>
                </Card>

                <Card padding="md" className="demo-stack">
                  <SectionHeader
                    title="AttachButton / VoiceButton / ReasoningPicker"
                    detail="干净锐利的线条图标（已去除 + / × / ✓ 灰底），带弹簧形变与徽标。"
                  />
                  <div>
                    <div className="demo-label">附件按钮（常态 / 打开旋转 / 计数徽标 / 回形针）</div>
                    <div className="demo-flex" style={{ gap: 14 }}>
                      <AttachButton />
                      <AttachButton open />
                      <AttachButton count={3} />
                      <AttachButton icon="paperclip" count={1} />
                    </div>
                  </div>
                  <div>
                    <div className="demo-label">语音按钮（idle / listening 波形 / processing）</div>
                    <div className="demo-flex" style={{ gap: 14 }}>
                      <VoiceButton state="idle" />
                      <VoiceButton state="listening" duration="0:04" />
                      <VoiceButton state="processing" />
                      <ReasoningPicker value={effort} options={REASONING_OPTIONS} onChange={setEffort} direction="up" />
                    </div>
                  </div>
                </Card>
              </Grid>

              <Card padding="md" className="demo-stack">
                <SectionHeader
                  title="AttachmentChip 附件胶囊"
                  detail="支持图片、文档、代码、音频四种类型与加载态。"
                />
                <div className="demo-flex">
                  <AttachmentChip name="diagram.png" meta="1.4 MB" kind="image" onRemove={() => {}} />
                  <AttachmentChip name="spec-v2.pdf" meta="3.8 MB" kind="file" onRemove={() => {}} />
                  <AttachmentChip name="kv_cache.rs" meta="8.2 KB" kind="code" onRemove={() => {}} />
                  <AttachmentChip name="voice_note.m4a" meta="0:18" kind="audio" onRemove={() => {}} />
                  <AttachmentChip name="embedding.bin" meta="解析中…" kind="file" loading />
                </div>
              </Card>
            </div>
          ) : null}

          {tab === "overview" ? (
            <div className="demo-section">
              <SectionHeader
                title="7 套精选主题强调色（支持局部作用域嵌套）"
                detail="点击任意卡片即可全局切换主题；每张卡片均独立挂载 data-accent，可直观对比配色质感。"
              />
              <Card padding="sm" style={{ marginBottom: 14 }}>
                <AccentPicker showLabels />
              </Card>
              <div className="demo-theme-strip">
                {ACCENT_PRESETS.map((preset) => {
                  const selected = accent === preset.id;
                  return (
                    <div key={preset.id} data-accent={preset.id}>
                      <Card
                        variant="interactive"
                        padding="sm"
                        onClick={() => {
                          setAccent(preset.id);
                          toast.accent(`已切换主题：${preset.label}`, `data-accent="${preset.id}"`);
                        }}
                        className={selected ? "!border-accent-line ring-2 ring-accent-ring" : undefined}
                      >
                        <div className="demo-row-between" style={{ marginBottom: 12 }}>
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3.5 w-3.5 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                              style={{
                                background: resolvedMode === "dark" ? preset.swatchDark : preset.swatch,
                              }}
                            />
                            <span className="text-[13px] font-semibold text-ink">
                              {preset.label}
                            </span>
                          </div>
                          {selected ? (
                            <Pill tone="accent" className="!h-[18px] !px-1.5 !text-[10px]">
                              当前
                            </Pill>
                          ) : (
                            <Tag>{preset.id}</Tag>
                          )}
                        </div>
                        <Progress value={selected ? 0.84 : 0.56} animated={selected} className="mb-3" />
                        <div className="demo-row-between">
                          <Button size="xs" variant="primary">主按钮</Button>
                          <Button size="xs" variant="soft">柔和</Button>
                        </div>
                      </Card>
                    </div>
                  );
                })}
              </div>

              <div className="demo-grid-2" style={{ marginTop: 18 }}>
                <Card padding="md">
                  <SectionHeader title="SwitcherList 模型切换" detail="带弹簧滑动选中高亮与元信息标签。" />
                  <SwitcherList label="可用推理后端" groups={switcherGroups} />
                </Card>
                <Card padding="md" className="demo-stack" style={{ gap: 14 }}>
                  <SectionHeader title="快捷命令与长文本" detail="Kbd 键帽与 MarqueeText 边缘渐隐滚动。" />
                  <div className="demo-stack-sm">
                    <Row title="打开命令面板" detail="随时快速切换本地模型与会话">
                      <Kbd keys={["⌘", "K"]} />
                    </Row>
                    <Row title="切换侧边栏" detail="最大化对话与日志视口">
                      <Kbd keys={["⌘", "B"]} />
                    </Row>
                    <Row title="重新加载权重" detail="释放并重建 KV Cache">
                      <Kbd keys={["⌘", "⇧", "R"]} />
                    </Row>
                  </div>
                  <div className="rounded-[10px] border border-line bg-well" style={{ padding: "10px 12px" }}>
                    <div className="demo-label" style={{ marginBottom: 4 }}>悬浮查看全名（自动往返滚动）</div>
                    <MarqueeText
                      text="Qwen4-35B-A3B-GSQ-RCO-GGUF--mlx-community-4bit-quantized-metal-engine"
                      className="block font-mono text-[12px] text-ink"
                    />
                  </div>
                </Card>
              </div>
            </div>
          ) : null}

          {tab === "layout" ? (
            <div className="demo-section demo-stack" style={{ gap: 24 }}>
              <div>
                <SectionHeader
                  title="Card 变体与可选状态"
                  detail="覆盖 default / well / glass / accent / interactive(selected) / dashed 六种精密表面。"
                />
                <Grid cols={3} gap="md" className="demo-responsive-grid">
                  <Card variant="default" padding="md">
                    <div className="demo-row-between" style={{ marginBottom: 8 }}>
                      <span className="text-[13px] font-semibold text-ink">Default 默认卡</span>
                      <Tag>default</Tag>
                    </div>
                    <p style={{ margin: 0, fontSize: 12, lineHeight: 1.55, color: "var(--ink2)" }}>
                      通用内容容器，细腻微边框 + 分层投影，适配明暗双色。
                    </p>
                  </Card>

                  <Card variant="well" padding="md">
                    <div className="demo-row-between" style={{ marginBottom: 8 }}>
                      <span className="text-[13px] font-semibold text-ink">Well 凹陷槽卡</span>
                      <Tag>well</Tag>
                    </div>
                    <p style={{ margin: 0, fontSize: 12, lineHeight: 1.55, color: "var(--ink2)" }}>
                      内阴影次级层级，适合嵌套代码、参数或次要汇总区块。
                    </p>
                  </Card>

                  <Card variant="accent" padding="md">
                    <div className="demo-row-between" style={{ marginBottom: 8 }}>
                      <span className="text-[13px] font-semibold text-ink">Accent 主题光感卡</span>
                      <Pill tone="accent" className="!h-[18px] !px-1.5 !text-[10px]">推荐</Pill>
                    </div>
                    <p style={{ margin: 0, fontSize: 12, lineHeight: 1.55, color: "var(--ink2)" }}>
                      随当前主题色自动生成柔和顶光渐变与高光描边。
                    </p>
                  </Card>

                  {(
                    [
                      { key: "fast", title: "极速响应", desc: "Llama 3.3 8B · ~95 tok/s", icon: "bolt" as IconName },
                      { key: "balanced", title: "均衡推理", desc: "Qwen3 32B · ~46 tok/s", icon: "brain" as IconName },
                    ] as const
                  ).map((item) => {
                    const active = selectedCard === item.key;
                    return (
                      <Card
                        key={item.key}
                        variant="interactive"
                        selected={active}
                        padding="md"
                        onClick={() => setSelectedCard(item.key)}
                      >
                        <div className="demo-row-between" style={{ marginBottom: 8 }}>
                          <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
                            <Icon name={item.icon} size={17} className="text-accent" />
                            {item.title}
                          </span>
                          {active ? (
                            <Pill tone="accent" className="!h-[18px] !px-1.5 !text-[10px]">已选</Pill>
                          ) : null}
                        </div>
                        <p style={{ margin: 0, fontSize: 12, lineHeight: 1.55, color: "var(--ink2)" }}>
                          {item.desc}
                        </p>
                      </Card>
                    );
                  })}

                  <Card
                    variant="dashed"
                    padding="md"
                    onClick={() => toast.info("已触发导入向导", "拖入 .gguf / .safetensors 文件")}
                    className="flex cursor-pointer flex-col items-center justify-center gap-1.5 text-center"
                  >
                    <Icon name="download" size={20} className="text-accent" />
                    <div className="text-[12.5px] font-semibold text-ink">拖入本地模型文件</div>
                    <div className="text-[11px] text-ink3">支持 GGUF / MLX 权重</div>
                  </Card>
                </Grid>
              </div>

              <div>
                <SectionHeader
                  title="StatCard 指标卡 + Callout 提示横幅"
                  detail="可直接组合为本地 AI 仪表盘 Bento 布局。"
                  actions={
                    !calloutOpen ? (
                      <Button size="xs" variant="soft" onClick={() => setCalloutOpen(true)}>
                        恢复提示横幅
                      </Button>
                    ) : null
                  }
                />
                <div className="demo-stack">
                  <Callout
                    open={calloutOpen}
                    tone="accent"
                    title="Metal 硬件加速已启用"
                    description="当前 Apple Silicon 统一内存可用 64 GB，建议为 32B 模型分配至少 24 GB 显存预算以获得最佳吞吐。"
                    onDismiss={() => setCalloutOpen(false)}
                  />
                  <Grid cols={3} gap="md" className="demo-responsive-grid">
                    <StatCard
                      icon="gauge"
                      label="平均解码速度"
                      value={currentTps.toFixed(1)}
                      unit="tok/s"
                      delta="+6.2%"
                      live={streaming}
                      footer="最近 60 秒滚动均值"
                    />
                    <StatCard
                      icon="database"
                      label="KV Cache 命中"
                      value="92.4"
                      unit="%"
                      delta="+1.8%"
                      footer="Prefix Caching 已开启"
                    />
                    <StatCard
                      icon="thermometer"
                      label="GPU 温度"
                      value="54"
                      unit="°C"
                      delta="正常"
                      deltaTone="neutral"
                      footer="风扇转速 1480 RPM"
                    />
                  </Grid>
                </div>
              </div>

              <Grid cols={2} gap="md" className="demo-responsive-grid-2">
                <SettingsGroup
                  title="推理引擎设置"
                  description="分组设置卡（SettingsGroup + Row）适合承载桌面偏好项。"
                  actions={<Button size="xs" variant="ghost" icon="restore">重置</Button>}
                >
                  <Row title="开机自动启动引擎" detail="登录系统后在后台静默就绪">
                    <Switch checked={switchOn} onChange={setSwitchOn} label="开机自动启动引擎" />
                  </Row>
                  <Row title="默认量化精度" detail="新导入模型的优先推荐格式">
                    <Select
                      size="sm"
                      value={selectValue}
                      onChange={setSelectValue}
                      options={[
                        { value: "qwen", label: "4-bit MLX" },
                        { value: "deepseek", label: "Q4_K_M" },
                        { value: "llama", label: "8-bit MLX" },
                      ]}
                    />
                  </Row>
                  <Row title="详细日志输出" detail="记录每个请求的 prompt / eval 耗时">
                    <Checkbox checked={checked} onChange={setChecked} label="开启" />
                  </Row>
                </SettingsGroup>

                <Card padding="md" className="demo-stack">
                  <SectionHeader
                    title="Divider 与 Drawer 抽屉"
                    detail="Divider 区分区块，Drawer 承载高密度参数面板。"
                  />
                  <div className="demo-stack-sm">
                    <Divider />
                    <Divider label="高级选项" />
                    <div className="demo-flex" style={{ paddingTop: 4 }}>
                      <span className="text-[12px] text-ink2">工具栏</span>
                      <Divider orientation="vertical" />
                      <span className="text-[12px] text-ink2">检查器</span>
                      <Divider orientation="vertical" />
                      <span className="text-[12px] text-ink2">日志流</span>
                    </div>
                  </div>
                  <Divider label="交互预览" />
                  <div className="demo-flex">
                    <Button variant="primary" size="sm" icon="sidebar" onClick={() => setDrawerOpen(true)}>
                      打开右侧 Drawer
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toast.info("支持 left / right / bottom", "复用 Modal 焦点陷阱与 Escape 栈")}
                    >
                      查看说明
                    </Button>
                  </div>
                </Card>
              </Grid>

              <div>
                <SectionHeader
                  title="桌面工作台骨架：AppShell + SidebarNav + Toolbar + SplitPane"
                  detail="可点击折叠左侧边栏、开关右侧检查器，以及直接拖拽中间分隔条调整双栏比例（双击重置）。"
                />
                <AppShell
                  style={{ height: 420 }}
                  sidebarCollapsed={shellCollapsed}
                  inspectorOpen={shellInspectorOpen}
                  sidebar={
                    <SidebarNav
                      collapsed={shellCollapsed}
                      value={shellNav}
                      onChange={setShellNav}
                      groups={shellGroups}
                      header={
                        <div className="demo-flex" style={{ justifyContent: shellCollapsed ? "center" : "flex-start", gap: 8 }}>
                          <span className="demo-brand-mark" style={{ width: 24, height: 24, borderRadius: 7 }}>
                            <Icon name="sparkles" size={13} />
                          </span>
                          {!shellCollapsed ? (
                            <span className="text-[12.5px] font-semibold text-ink">mimi Studio</span>
                          ) : null}
                        </div>
                      }
                      footer={
                        <div className="demo-flex" style={{ justifyContent: shellCollapsed ? "center" : "space-between", gap: 6 }}>
                          {!shellCollapsed ? (
                            <span className="inline-flex items-center gap-1.5 text-[11px] text-ink3">
                              <PulseDot size={5.5} color="var(--good)" active />
                              本地已连接
                            </span>
                          ) : null}
                          <IconButton
                            size="iconXs"
                            variant="ghost"
                            icon={shellCollapsed ? "chevronRight" : "chevronLeft"}
                            label={shellCollapsed ? "展开侧边栏" : "折叠侧边栏"}
                            onClick={() => setShellCollapsed((prev) => !prev)}
                          />
                        </div>
                      }
                    />
                  }
                  header={
                    <Toolbar
                      left={
                        <>
                          <IconButton
                            size="iconSm"
                            icon="sidebar"
                            label="切换侧边栏"
                            onClick={() => setShellCollapsed((prev) => !prev)}
                          />
                          <Divider orientation="vertical" />
                          <span className="text-[12.5px] font-semibold text-ink">
                            {shellGroups.flatMap((g) => g.items).find((i) => i.key === shellNav)?.label}
                          </span>
                        </>
                      }
                      right={
                        <>
                          <Button
                            size="xs"
                            variant={shellInspectorOpen ? "soft" : "secondary"}
                            icon="sliders"
                            onClick={() => setShellInspectorOpen((prev) => !prev)}
                          >
                            检查器
                          </Button>
                          <Button
                            size="xs"
                            variant="primary"
                            icon="play"
                            onClick={() => toast.success("已启动本地推理")}
                          >
                            运行
                          </Button>
                        </>
                      }
                    />
                  }
                  inspector={
                    <div className="demo-stack" style={{ padding: 14, gap: 14 }}>
                      <div className="demo-row-between">
                        <span className="text-[12px] font-semibold text-ink">参数检查器</span>
                        <Tag>{activeModel.quant}</Tag>
                      </div>
                      <Field label="温度" hint={temperature.toFixed(2)}>
                        <Slider
                          value={temperature}
                          min={0}
                          max={2}
                          step={0.05}
                          onChange={setTemperature}
                          label="工作台温度"
                        />
                      </Field>
                      <Field label="Top-P" hint={topP.toFixed(2)}>
                        <Slider
                          value={topP}
                          min={0.1}
                          max={1}
                          step={0.05}
                          onChange={setTopP}
                          label="工作台 Top-P"
                        />
                      </Field>
                      <Divider />
                      <ResourceMeter
                        label="显存分配"
                        total={64}
                        unit="GB"
                        value={activeModel.weights + activeModel.kv}
                        showLegend={false}
                      />
                    </div>
                  }
                >
                  <SplitPane
                    defaultRatio={0.58}
                    primary={
                      <div className="demo-stack" style={{ padding: 16 }}>
                        <div className="demo-row-between">
                          <span className="text-[12.5px] font-semibold text-ink">主视图 · {activeModel.name}</span>
                          <Pill tone="good" dot pulse>就绪</Pill>
                        </div>
                        <p style={{ margin: 0, fontSize: 12, lineHeight: 1.6, color: "var(--ink2)" }}>
                          这是 SplitPane 的左侧主工作区，左右拖动中间分隔条即可平滑缩放双栏比例，双击分隔条可恢复默认比例。
                        </p>
                        <Grid cols={2} gap="sm">
                          <Card variant="well" padding="sm">
                            <Metric label="吞吐" value={currentTps.toFixed(1)} unit="tok/s" />
                          </Card>
                          <Card variant="well" padding="sm">
                            <Metric label="上下文" value="131K" unit="tok" />
                          </Card>
                        </Grid>
                        <ThinkingIndicator variant={thinkMode} label="等待新指令…" active={streaming} />
                      </div>
                    }
                    secondary={
                      <div className="demo-stack-sm" style={{ padding: 16, height: "100%", background: "color-mix(in oklab, var(--well) 35%, transparent)" }}>
                        <div className="text-[12px] font-semibold text-ink">实时输出 / 日志流</div>
                        <div
                          className="rounded-[10px] border border-line bg-surface font-mono text-[11px] leading-[1.7] text-ink2"
                          style={{ padding: "10px 12px" }}
                        >
                          <div>[17:12:01] metal backend initialized</div>
                          <div>[17:12:02] loaded {activeModel.name}</div>
                          <div>[17:12:02] kv cache allocated ({activeModel.kv} GB)</div>
                          <div style={{ color: "var(--good)" }}>[17:12:03] ready at 127.0.0.1:8080</div>
                        </div>
                      </div>
                    }
                  />
                </AppShell>
              </div>
            </div>
          ) : null}

          {tab === "motion" ? (
            <div className="demo-section demo-stack" style={{ gap: 24 }}>
              {/* 1. 灵动状态胶囊 + 物理弹簧数字 */}
              <div>
                <SectionHeader
                  title="灵动状态胶囊 (MorphPill) 与弹簧数字 (AnimatedNumber)"
                  detail="模拟本地 AI 引擎全生命周期状态流转：宽度、图标、色调与关键指标全部由弹簧无缝插值。"
                  actions={
                    <Button
                      size="xs"
                      variant={autoPhase ? "soft" : "secondary"}
                      icon={autoPhase ? "pause" : "play"}
                      onClick={() => setAutoPhase((prev) => !prev)}
                    >
                      {autoPhase ? "停止轮播" : "自动演示流程"}
                    </Button>
                  }
                />
                <Card padding="md" className="demo-stack">
                  <div className="demo-row-between" style={{ gap: 14 }}>
                    <MorphPill
                      stateKey={activePhase.key}
                      tone={activePhase.tone}
                      label={activePhase.pillLabel}
                      meta={activePhase.meta}
                      leading={
                        activePhase.key === "loading" ? (
                          <Spinner size={13} />
                        ) : activePhase.key === "streaming" ? (
                          <PulseDot size={6} color="var(--good)" active />
                        ) : (
                          <Icon name={activePhase.icon} size={14} />
                        )
                      }
                    />
                    <Segmented<EnginePhase>
                      size="sm"
                      value={phase}
                      onChange={(next) => {
                        setAutoPhase(false);
                        setPhase(next);
                      }}
                      options={ENGINE_PHASES.map((p) => ({ value: p.key, label: p.label }))}
                    />
                  </div>
                  <Divider />
                  <Grid cols={3} gap="md" className="demo-responsive-grid">
                    <Card variant="well" padding="sm">
                      <div className="demo-label" style={{ marginBottom: 4 }}>实时解码吞吐</div>
                      <div className="text-[26px] font-bold tracking-[-0.03em] text-ink">
                        <AnimatedNumber value={activePhase.tps} decimals={1} suffix=" tok/s" />
                      </div>
                    </Card>
                    <Card variant="well" padding="sm">
                      <div className="demo-label" style={{ marginBottom: 4 }}>统一内存占用</div>
                      <div className="text-[26px] font-bold tracking-[-0.03em] text-ink">
                        <AnimatedNumber value={activePhase.vram} decimals={1} suffix=" GB" />
                      </div>
                    </Card>
                    <Card variant="well" padding="sm">
                      <div className="demo-label" style={{ marginBottom: 4 }}>累计生成 Token</div>
                      <div className="text-[26px] font-bold tracking-[-0.03em] text-ink">
                        <AnimatedNumber
                          value={activePhase.tokens}
                          format={(n) => Math.round(n).toLocaleString()}
                          suffix=" tok"
                        />
                      </div>
                    </Card>
                  </Grid>
                </Card>
              </div>

              {/* 2. 物理弹簧曲线实验室 */}
              <div>
                <SectionHeader
                  title="物理弹簧实验室 (springs)"
                  detail="点击任意轨道或「同步发射」，直观对比 6 套内置弹簧曲线（刚度 / 阻尼 / 质量）的回弹手感。"
                  actions={
                    <Button size="xs" variant="primary" icon="bolt" onClick={fireAllSprings}>
                      同步发射
                    </Button>
                  }
                />
                <Card padding="md" className="demo-stack-sm">
                  {SPRING_META.map((item) => {
                    const active = springOn[item.key];
                    return (
                      <div
                        key={item.key}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "minmax(150px, 190px) minmax(0, 1fr)",
                          alignItems: "center",
                          gap: 14,
                        }}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[12px] font-semibold text-ink">
                              {item.key}
                            </span>
                            <Tag>{item.spec}</Tag>
                          </div>
                          <div className="text-[11px] text-ink3" style={{ marginTop: 2 }}>
                            {item.desc}
                          </div>
                        </div>
                        <div
                          role="button"
                          tabIndex={0}
                          aria-label={`发射 ${item.key} 弹簧`}
                          className="demo-spring-track"
                          onClick={() =>
                            setSpringOn((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSpringOn((prev) => ({ ...prev, [item.key]: !prev[item.key] }));
                            }
                          }}
                          style={{ justifyContent: active ? "flex-end" : "flex-start" }}
                        >
                          <motion.span
                            layout
                            transition={springs[item.key]}
                            className="demo-spring-puck"
                          />
                        </div>
                      </div>
                    );
                  })}
                </Card>
              </div>

              {/* 3. SpotlightCard 聚光卡 + GlowFrame 流光框 */}
              <div>
                <SectionHeader
                  title="光标聚光卡 (SpotlightCard) 与流光描边 (GlowFrame)"
                  detail="基于 useMotionValue 零重渲染追踪光标，120fps 顺滑响应；GlowFrame 兼容 WKWebView / Safari 15。"
                  actions={
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-ink2 select-none">
                      <Switch checked={tiltEnabled} onChange={setTiltEnabled} label="3D 微倾" />
                      <span>3D 微倾</span>
                    </label>
                  }
                />
                <Grid cols={3} gap="md" className="demo-responsive-grid">
                  {[
                    { icon: "brain" as IconName, title: "本地隐私推理", desc: "移动鼠标感受随光标游走的主题色柔光与边缘高光描边。" },
                    { icon: "waveform" as IconName, title: "实时流式响应", desc: "全部动画属性均运行在 GPU 合成层，不触发 React 重渲染。" },
                    { icon: "palette" as IconName, title: "多主题自适应", desc: "切换顶部任意主题色，聚光晕与流光束即时同步更新。" },
                  ].map((card) => (
                    <SpotlightCard key={card.title} tilt={tiltEnabled} padding="md">
                      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-well text-accent">
                        <Icon name={card.icon} size={18} />
                      </div>
                      <div className="text-[13.5px] font-semibold text-ink">{card.title}</div>
                      <p style={{ margin: "6px 0 0", fontSize: 12, lineHeight: 1.55, color: "var(--ink2)" }}>
                        {card.desc}
                      </p>
                    </SpotlightCard>
                  ))}
                </Grid>

                <div style={{ marginTop: 14 }}>
                  <GlowFrame active={glowActive}>
                    <div className="demo-row-between" style={{ gap: 12, padding: "16px 18px" }}>
                      <div className="min-w-0" style={{ flex: 1 }}>
                        <div className="flex items-center gap-2" style={{ marginBottom: 6 }}>
                          <Icon name="sparkles" size={16} className="text-accent" />
                          <span className="text-[13px] font-semibold text-ink">AI 对话输入框 / 流光状态容器</span>
                          <Pill tone={glowActive ? "accent" : "neutral"} dot pulse={glowActive} className="!h-[18px] !px-2 !text-[10px]">
                            {glowActive ? "推理流光中" : "已静默"}
                          </Pill>
                        </div>
                        <p style={{ margin: 0, fontSize: 12, color: "var(--ink2)" }}>
                          适合包裹正在生成响应的输入框或活跃 Agent 任务卡片，无需 CSS @property。
                        </p>
                      </div>
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 text-[12px] text-ink2 select-none">
                        <Switch checked={glowActive} onChange={setGlowActive} label="激活流光" />
                        <span>流光</span>
                      </label>
                    </div>
                  </GlowFrame>
                </div>
              </div>

              {/* 4. 磁吸微交互 + 错峰列表编排 */}
              <Grid cols={2} gap="md" className="demo-responsive-grid-2">
                <Card padding="md" className="demo-stack">
                  <SectionHeader
                    title="磁吸交互 (Magnetic)"
                    detail="指针靠近时轻柔吸附并跟随偏移，离开后以 tactile 弹簧归位。"
                  />
                  <div className="demo-flex" style={{ gap: 14, padding: "12px 4px" }}>
                    <Magnetic>
                      <Button variant="primary" icon="send">发送指令</Button>
                    </Magnetic>
                    <Magnetic>
                      <Button variant="soft" icon="sparkles">优化提示词</Button>
                    </Magnetic>
                    <Magnetic>
                      <IconButton variant="secondary" size="icon" icon="microphone" label="语音输入" />
                    </Magnetic>
                    <Magnetic>
                      <IconButton variant="secondary" size="icon" icon="heart" label="收藏" />
                    </Magnetic>
                  </div>
                  <Divider label="Reveal 方向入场" />
                  <div className="demo-row-between">
                    <span className="text-[12px] text-ink3">带模糊消散的物理浮现</span>
                    <Button size="xs" variant="ghost" icon="refresh" onClick={() => setRevealSeed((s) => s + 1)}>
                      重播浮现
                    </Button>
                  </div>
                  <Grid cols={3} gap="sm" key={revealSeed}>
                    <Reveal direction="up" delay={0}>
                      <Card variant="well" padding="sm" className="text-center text-[11.5px] font-medium text-ink2">Up 浮入</Card>
                    </Reveal>
                    <Reveal direction="left" delay={0.08}>
                      <Card variant="well" padding="sm" className="text-center text-[11.5px] font-medium text-ink2">Left 滑入</Card>
                    </Reveal>
                    <Reveal direction="none" delay={0.16}>
                      <Card variant="well" padding="sm" className="text-center text-[11.5px] font-medium text-ink2">Blur 聚焦</Card>
                    </Reveal>
                  </Grid>
                </Card>

                <Card padding="md" className="demo-stack">
                  <SectionHeader
                    title="错峰列表编排 (StaggerList)"
                    detail="新增、移除或重排任务时触发平滑 layout 重排。"
                    actions={
                      <div className="demo-flex" style={{ gap: 6 }}>
                        <Button
                          size="xs"
                          variant="soft"
                          icon="plus"
                          onClick={() => {
                            const id = `q${queueSeq}`;
                            setQueueSeq((n) => n + 1);
                            setQueue((prev) => [
                              { id, title: `新推理任务 #${queueSeq}`, meta: "刚加入", tone: "accent" },
                              ...prev,
                            ]);
                          }}
                        >
                          新增
                        </Button>
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => setQueue((prev) => [...prev].sort(() => Math.random() - 0.5))}
                        >
                          洗牌
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          icon="refresh"
                          onClick={() => {
                            setQueue(INITIAL_QUEUE);
                            setQueueSeed((s) => s + 1);
                          }}
                        >
                          重播
                        </Button>
                      </div>
                    }
                  />
                  <StaggerList key={queueSeed} className="demo-stack-sm">
                    <AnimatePresence initial={false}>
                      {queue.map((item) => (
                        <StaggerItem key={item.id}>
                          <div
                            className="demo-row-between rounded-[10px] border border-line bg-well/65"
                            style={{ padding: "8px 10px" }}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <Pill tone={item.tone} dot className="!h-[18px] !px-1.5 !text-[10px]">
                                {item.meta}
                              </Pill>
                              <span className="truncate text-[12px] font-medium text-ink">
                                {item.title}
                              </span>
                            </div>
                            <IconButton
                              size="iconXs"
                              variant="ghost"
                              icon="close"
                              label="移除任务"
                              onClick={() => setQueue((prev) => prev.filter((q) => q.id !== item.id))}
                            />
                          </div>
                        </StaggerItem>
                      ))}
                    </AnimatePresence>
                  </StaggerList>
                </Card>
              </Grid>

              {/* 5. StreamingText 流式文字渐显 */}
              <Card padding="md" className="demo-stack">
                <SectionHeader
                  title="AI 流式文字渐显 (StreamingText)"
                  detail="中英混排智能分词（中文逐字、英文逐词），带柔焦渐显与呼吸光标。"
                  actions={
                    <Button
                      size="xs"
                      variant="primary"
                      icon="refresh"
                      onClick={() => setStreamSeed((s) => s + 1)}
                    >
                      重播流式生成
                    </Button>
                  }
                />
                <div
                  className="rounded-[12px] border border-line bg-well/60 text-[13.5px] leading-[1.75] text-ink"
                  style={{ padding: "14px 16px", minHeight: 74 }}
                >
                  <StreamingText key={streamSeed} text={STREAM_SAMPLE} speedMs={28} />
                </div>
              </Card>
            </div>
          ) : null}

          {tab === "controls" ? (
            <div className="demo-section demo-stack">
              <SectionHeader
                title="Button / IconButton / CopyButton / Tooltip"
                detail="真实弹簧按压反馈、加载态平滑切换与图标形态形变。"
                actions={
                  <CopyButton
                    text={'<Button variant="primary" icon="send">发送</Button>'}
                    size="sm"
                    label="复制示例"
                    copiedLabel="已复制"
                  />
                }
              />
              <Card className="demo-flex">
                <Button variant="primary" icon="send">发送</Button>
                <Button variant="secondary">次要按钮</Button>
                <Button variant="ghost" icon="sliders">调整参数</Button>
                <Button variant="soft" icon="sparkles">智能推荐</Button>
                <Button variant="danger" icon="trash">删除模型</Button>
                <Button pill variant="primary" icon="heart">胶囊风格</Button>
                <Button
                  loading={isLoadingBtn}
                  icon="refresh"
                  onClick={() => {
                    setIsLoadingBtn(true);
                    window.setTimeout(() => {
                      setIsLoadingBtn(false);
                      toast.success("加载完成", "引擎已同步最新配置");
                    }, 1600);
                  }}
                >
                  {isLoadingBtn ? "同步中…" : "点击模拟加载"}
                </Button>
                <Button disabled>已禁用</Button>
              </Card>

              <div className="demo-grid-2">
                <Card>
                  <div className="demo-label">尺寸层级</div>
                  <div className="demo-flex">
                    <Button size="xs" variant="primary">XS 26px</Button>
                    <Button size="sm" variant="primary">SM 30px</Button>
                    <Button size="md" variant="primary">MD 34px</Button>
                  </div>
                  <div className="demo-label" style={{ marginTop: 16 }}>图标按钮与状态</div>
                  <div className="demo-flex">
                    <Tooltip content="关闭" shortcut="ESC">
                      <IconButton icon="close" label="关闭" />
                    </Tooltip>
                    <Tooltip content="更多操作" side="bottom">
                      <IconButton icon="more" label="更多" variant="soft" size="iconMd" />
                    </Tooltip>
                    <Tooltip content="置顶会话" side="top">
                      <IconButton icon="pin" label="置顶" variant="secondary" size="icon" />
                    </Tooltip>
                    <Tooltip content="危险操作" side="right">
                      <IconButton icon="trash" label="删除" size="iconXs" variant="danger" />
                    </Tooltip>
                    <Spinner size={18} className="text-accent" />
                  </div>
                </Card>

                <Card>
                  <div className="demo-label">Tooltip 四方向与 Kbd 键帽</div>
                  <div className="demo-flex" style={{ paddingTop: 6 }}>
                    <Tooltip content="上方提示" shortcut="⌘1" side="top">
                      <Button size="sm">Top</Button>
                    </Tooltip>
                    <Tooltip content="下方提示" shortcut="⌘2" side="bottom">
                      <Button size="sm">Bottom</Button>
                    </Tooltip>
                    <Tooltip content="左侧提示" side="left">
                      <Button size="sm">Left</Button>
                    </Tooltip>
                    <Tooltip content="右侧提示" side="right">
                      <Button size="sm">Right</Button>
                    </Tooltip>
                  </div>
                  <div className="demo-label" style={{ marginTop: 16 }}>快捷键组合</div>
                  <div className="demo-flex">
                    <Kbd keys={["⌘", "K"]} />
                    <Kbd keys={["⌘", "Enter"]} />
                    <Kbd keys={["⇧", "Tab"]} />
                    <Kbd size="xs">ESC</Kbd>
                  </div>
                </Card>
              </div>
              <Divider />
              <SectionHeader
                title="精密表单控件"
                detail="下凹式输入槽、发光聚焦环、键盘可导航 Select、按压拉伸 Switch、SVG 路径勾选 Checkbox 与滑动 Segmented。"
              />
              <div className="demo-grid-3">
                <Card className="demo-stack">
                  <Field label="服务端点" hint="本地网关">
                    <Input defaultValue="http://127.0.0.1:8080/v1" placeholder="输入地址" />
                  </Field>
                  <Field label="搜索过滤">
                    <SearchInput value={search} onChange={setSearch} clearLabel="清除搜索" />
                  </Field>
                  <Field
                    label="API 密钥（校验演示）"
                    error={errorField ? undefined : "密钥不能为空"}
                  >
                    <Input
                      error={!errorField}
                      value={errorField}
                      onChange={(e) => setErrorField(e.target.value)}
                      placeholder="sk-local-..."
                    />
                  </Field>
                  <Field label="紧凑搜索">
                    <SearchInput size="sm" value="" onChange={() => {}} placeholder="搜索模型…" />
                  </Field>
                </Card>

                <Card className="demo-stack">
                  <Field label="模型家族（支持方向键）">
                    <Select
                      value={selectValue}
                      onChange={setSelectValue}
                      icon="models"
                      className="w-full"
                      options={[
                        { value: "qwen", label: "Qwen3 系列" },
                        { value: "deepseek", label: "DeepSeek-R1 系列" },
                        { value: "llama", label: "Llama 3.3 系列" },
                      ]}
                    />
                  </Field>
                  <Field label={`温度 (Temperature)`} hint={temperature.toFixed(2)}>
                    <Slider
                      value={temperature}
                      min={0}
                      max={2}
                      step={0.01}
                      showValue
                      onChange={setTemperature}
                      label="温度"
                    />
                  </Field>
                  <Field label="Top-P 采样" hint={topP.toFixed(2)}>
                    <Slider
                      value={topP}
                      min={0.1}
                      max={1}
                      step={0.05}
                      showValue
                      onChange={setTopP}
                      label="Top-P"
                    />
                  </Field>
                  <div className="demo-flex" style={{ gap: 20, paddingTop: 4 }}>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-ink2 select-none">
                      <Switch checked={switchOn} onChange={setSwitchOn} label="流式输出" />
                      <span>流式输出</span>
                    </label>
                    <Checkbox checked={checked} onChange={setChecked} label="记住上次会话" />
                  </div>
                </Card>

                <Card className="demo-stack">
                  <div>
                    <div className="demo-label">Segmented · surface</div>
                    <Segmented
                      value={seg}
                      onChange={setSeg}
                      options={[
                        { value: "day", label: "今日" },
                        { value: "week", label: "本周" },
                        { value: "month", label: "本月" },
                      ]}
                    />
                  </div>
                  <div>
                    <div className="demo-label">Segmented · accent / sm</div>
                    <Segmented
                      size="sm"
                      variant="accent"
                      value={segAccent}
                      onChange={setSegAccent}
                      options={[
                        { value: "auto", label: "自动", icon: "sparkles" },
                        { value: "metal", label: "Metal", icon: "cpu" },
                        { value: "cpu", label: "CPU" },
                      ]}
                    />
                  </div>
                  <Field label="系统提示词">
                    <Textarea rows={4} defaultValue="你是一个运行在本地设备上的高效 AI 助手。" />
                  </Field>
                </Card>
              </div>
            </div>
          ) : null}

          {tab === "data" ? (
            <div className="demo-section demo-stack">
              <SectionHeader
                title="数据展示与本地 AI 遥测"
                detail="状态药丸、等宽指标、趋势线、分段内存仪表、进度条、骨架屏与结构化卡片。"
              />
              <Card className="demo-flex">
                <Pill>中性</Pill>
                <Pill tone="accent" dot pulse>运行中</Pill>
                <Pill tone="good" dot>已连接</Pill>
                <Pill tone="bad" dot>异常</Pill>
                <Pill tone="warn" dot>显存偏高</Pill>
                <Pill tone="info">同步中</Pill>
                <Tag>qwen3-32b</Tag>
                <Tag>MLX 4-bit</Tag>
                <PulseDot color="var(--good)" />
                <PulseDot color="var(--warn)" active={false} />
              </Card>

              <div className="demo-grid-2">
                <Card padding="none">
                  <CardHeader
                    title="下载与加载进度"
                    description="支持确定进度、完成态、警示态与不定态。"
                    actions={
                      <Button
                        size="xs"
                        onClick={() => setProgress((prev) => (prev >= 1 ? 0.28 : Math.min(1, prev + 0.18)))}
                      >
                        步进
                      </Button>
                    }
                  />
                  <CardContent className="demo-stack">
                    <div>
                      <div className="demo-label">权重下载 · {Math.round(progress * 100)}%</div>
                      <Progress value={progress} />
                    </div>
                    <div>
                      <div className="demo-label">校验完成</div>
                      <Progress value={1} tone="good" animated={false} />
                    </div>
                    <div>
                      <div className="demo-label">正在构建 KV Cache（不定态）</div>
                      <Progress value={0} indeterminate />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button size="xs" variant="ghost">取消</Button>
                    <Button size="xs" variant="primary">继续</Button>
                  </CardFooter>
                </Card>

                <Card>
                  <SectionHeader title="Skeleton 骨架屏" detail="加载本地模型目录时的平滑扫光占位。" />
                  <div className="flex items-center gap-3">
                    <Skeleton variant="circle" width={40} height={40} />
                    <div className="flex-1">
                      <Skeleton variant="text" width="48%" className="mb-2" />
                      <Skeleton variant="text" width="76%" />
                    </div>
                  </div>
                  <div style={{ marginTop: 16 }}>
                    <Skeleton variant="text" lines={3} />
                  </div>
                  <div className="demo-skel-grid">
                    <Skeleton height={48} />
                    <Skeleton height={48} />
                    <Skeleton height={48} />
                  </div>
                </Card>
              </div>
            </div>
          ) : null}

          {tab === "overlays" ? (
            <div className="demo-section demo-stack">
              <SectionHeader
                title="浮层、折叠与 Toast 通知"
                detail="Popover 磨砂菜单、带焦点陷阱的 Modal、平滑高度 Collapsible 与可暂停倒计时的 Toast 堆叠。"
              />
              <Card className="demo-flex">
                <div ref={menuRef} style={{ position: "relative" }}>
                  <Button
                    size="sm"
                    icon="more"
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    onClick={() => setMenuOpen((prev) => !prev)}
                  >
                    操作菜单
                  </Button>
                  <Popover open={menuOpen} className="absolute left-0 top-[calc(100%+6px)] z-40 w-[220px]">
                    <MenuLabel>当前模型</MenuLabel>
                    <MenuItem icon="refresh" label="重新加载" shortcut="⌘R" onClick={closeMenu} />
                    <MenuItem icon="copy" label="复制标识" active onClick={closeMenu} />
                    <MenuDivider />
                    <MenuItem icon="trash" label="卸载模型" danger onClick={closeMenu} />
                  </Popover>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  icon="layers"
                  onClick={() => {
                    closeMenu();
                    setModalOpen(true);
                  }}
                >
                  打开模态框
                </Button>
                <Button
                  size="sm"
                  icon="chevronDown"
                  onClick={() => setCollapsibleOpen((prev) => !prev)}
                >
                  {collapsibleOpen ? "收起高级参数" : "展开高级参数"}
                </Button>
              </Card>

              <Collapsible open={collapsibleOpen}>
                <Card variant="well">
                  <div className="demo-grid-3">
                    <Field label="上下文窗口">
                      <Input type="number" defaultValue={131072} />
                    </Field>
                    <Field label="并发批大小">
                      <Input type="number" defaultValue={32} />
                    </Field>
                    <Field label="GPU 层数">
                      <Input type="number" defaultValue={64} />
                    </Field>
                  </div>
                </Card>
              </Collapsible>

              <Card>
                <div className="demo-label">Toast 通知演示（悬停自动暂停倒计时）</div>
                <div className="demo-flex">
                  <Button size="sm" variant="soft" onClick={() => toast.accent("已激活新主题", "所有组件色板已即时同步")}>
                    Accent
                  </Button>
                  <Button size="sm" onClick={() => toast.success("模型加载成功", "Qwen3 32B · 48.6 tok/s")}>
                    Success
                  </Button>
                  <Button size="sm" onClick={() => toast.info("检测到新版本", "midou v0.2.1 可用")}>
                    Info
                  </Button>
                  <Button size="sm" onClick={() => toast.warning("显存接近阈值", "当前已使用 86% 统一内存")}>
                    Warning
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => toast.error("推理进程中断", "请检查引擎日志")}>
                    Error
                  </Button>
                </div>
              </Card>

              <Card padding="none">
                <Empty
                  icon="folder"
                  title="暂无本地模型"
                  detail="导入 GGUF / MLX 权重文件，或连接远程兼容端点即可开始本地推理。"
                  action={
                    <Button
                      variant="primary"
                      size="sm"
                      icon="download"
                      onClick={() => toast.info("打开模型导入向导")}
                    >
                      导入模型
                    </Button>
                  }
                />
              </Card>
            </div>
          ) : null}

          {tab === "icons" ? (
            <div className="demo-section">
              <SectionHeader
                title={`Icon · ${ICON_NAMES.length} 枚 Phosphor 图标`}
                detail="默认 Duotone 双色风格，支持全局实时切换字重；点击任意图标即可复制名称。"
                actions={
                  <div className="demo-flex">
                    <Segmented<IconWeight>
                      size="sm"
                      value={iconWeight}
                      onChange={setIconWeight}
                      options={[
                        { value: "duotone", label: "双色" },
                        { value: "regular", label: "标准" },
                        { value: "light", label: "轻盈" },
                        { value: "bold", label: "粗体" },
                        { value: "fill", label: "实心" },
                      ]}
                    />
                    <SearchInput
                      size="sm"
                      value={iconQuery}
                      onChange={setIconQuery}
                      placeholder="搜索图标…"
                      containerClassName="w-[180px]"
                    />
                  </div>
                }
              />
              <div className="demo-icon-grid">
                {filteredIcons.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="demo-icon-cell"
                    onClick={async () => {
                      await copyText(name);
                      toast.success("已复制图标名", `<Icon name="${name}" />`);
                    }}
                  >
                    <Icon name={name} size={22} />
                    <span>{name}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </TabPanel>
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="确认卸载本地模型"
        closeLabel="关闭"
        footer={
          <>
            <Button size="sm" onClick={() => setModalOpen(false)}>取消</Button>
            <Button
              size="sm"
              variant="danger"
              icon="trash"
              onClick={() => {
                setModalOpen(false);
                toast.warning("已卸载模型", `${activeModel.name} 已从内存释放`);
              }}
            >
              卸载释放
            </Button>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: "var(--ink2)" }}>
          卸载后磁盘上的权重文件不会被删除，仅释放约 {activeModel.weights.toFixed(1)} GB 统一内存。
          模态框使用物理弹簧入场，焦点自动锁定在对话框内部，按 <Kbd size="xs">ESC</Kbd> 仅关闭最上层浮层。
        </p>
      </Modal>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        side="right"
        size="md"
        title="模型高级参数"
        description={`${activeModel.name} · ${activeModel.quant}`}
        closeLabel="关闭"
        footer={
          <>
            <Button size="sm" onClick={() => setDrawerOpen(false)}>取消</Button>
            <Button
              size="sm"
              variant="primary"
              icon="check"
              onClick={() => {
                setDrawerOpen(false);
                toast.success("参数已应用", `${activeModel.name} 已实时更新配置`);
              }}
            >
              应用配置
            </Button>
          </>
        }
      >
        <div className="demo-stack">
          <Callout
            tone="info"
            title="热更新支持"
            description="修改采样参数会立即生效，无需重新加载模型权重。"
          />
          <Field label="温度 (Temperature)" hint={temperature.toFixed(2)}>
            <Slider
              value={temperature}
              min={0}
              max={2}
              step={0.01}
              showValue
              onChange={setTemperature}
              label="抽屉温度"
            />
          </Field>
          <Field label="Top-P" hint={topP.toFixed(2)}>
            <Slider
              value={topP}
              min={0.1}
              max={1}
              step={0.05}
              showValue
              onChange={setTopP}
              label="抽屉 Top-P"
            />
          </Field>
          <Divider label="内存分配" />
          <ResourceMeter
            label="统一内存预算"
            total={64}
            unit="GB"
            segments={[
              { key: "weights", label: "权重", value: activeModel.weights, color: "var(--accent-fill)" },
              { key: "kv", label: "KV Cache", value: activeModel.kv, color: "var(--info)" },
              { key: "runtime", label: "运行时", value: activeModel.runtime, color: "var(--good)" },
            ]}
          />
        </div>
      </Drawer>

      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <MidouProvider defaultAccent="cobalt" defaultMode="dark">
      <DemoInner />
    </MidouProvider>
  );
}
