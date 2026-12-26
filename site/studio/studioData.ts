// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import type { ChatSessionStatus } from "../../src";

export type StudioView = "overview" | "chat" | "settings";
export type ThinkingLevel = "off" | "low" | "medium" | "high" | "xhigh";

export interface ThinkingLevelItem {
  id: ThinkingLevel;
  level: 0 | 1 | 2 | 3 | 4;
  label: string;
  description: string;
}

export const MIMI_THINKING_LEVELS: readonly ThinkingLevelItem[] = [
  { id: "off", level: 0, label: "关闭", description: "关闭思考，直接作答" },
  { id: "low", level: 1, label: "低", description: "轻度推理，快速响应" },
  { id: "medium", level: 2, label: "中", description: "均衡深度与速度" },
  { id: "high", level: 3, label: "高", description: "深度推理，适合难题" },
  { id: "xhigh", level: 4, label: "极高", description: "极致思考，全力推演" },
] as const;

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  thought?: string;
  streaming?: boolean;
  model?: string;
  tokensPerSec?: number;
  attachments?: string[];
}

export interface ChatSession {
  id: string;
  title: string;
  model: string;
  engineId: string;
  workspace?: string;
  status?: ChatSessionStatus;
  updatedAt: string;
  pinned?: boolean;
  group: "今天" | "本周";
  messages: ChatMessage[];
}

export interface EngineItem {
  id: "splash" | "omlx" | "mtplx";
  name: string;
  version: string;
  accent: string;
  backend: string;
  port: number;
  installed: boolean;
  description: string;
}

export interface LocalModelItem {
  id: string;
  name: string;
  engineId: "splash" | "omlx" | "mtplx";
  family: string;
  params: string;
  quant: string;
  sizeGb: number;
  ctx: string;
  tps: number;
  status: "loaded" | "installed" | "available";
  tags: string[];
}

export interface ActiveSessionRow {
  id: string;
  phase: "prefill" | "decode";
  protocol: "openai" | "claude";
  title: string;
  model: string;
  doneTokens: number;
  totalTokens: number | null;
  tps: number;
  etaText: string;
}

export interface RequestLogRow {
  id: string;
  protocol: "openai" | "claude";
  kind: "chat" | "api";
  model: string;
  latencyMs: number;
  tokensLabel: string;
  ttftLabel: string;
  decodeTpsLabel: string;
  ctxLabel: string;
  durationLabel: string;
  timeLabel: string;
}

export interface DailyActivityData {
  labels: string[];
  values: number[];
  totalRequests: number;
  totalTokensLabel: string;
}

export interface EngineLogEntry {
  id: string;
  level: "INFO" | "WARN" | "DEBUG";
  source: "splash" | "gateway" | "omlx";
  time: string;
  message: string;
}

export const MIMI_ENGINES: EngineItem[] = [
  {
    id: "splash",
    name: "Splash",
    version: "v1.7.6",
    accent: "var(--accent-fill)",
    backend: "Metal 3 · Speculative Decode",
    port: 9000,
    installed: true,
    description: "默认主力本地推理引擎，内置 KV 前缀缓存与草稿投机解码。",
  },
  {
    id: "omlx",
    name: "oMLX",
    version: "v0.8.5",
    accent: "var(--info)",
    backend: "MLX · Apple Silicon",
    port: 9001,
    installed: true,
    description: "轻量级 MLX 运行时，适合多模态与小参数高频并发场景。",
  },
  {
    id: "mtplx",
    name: "MTPLX",
    version: "v2.13.3",
    accent: "var(--good)",
    backend: "Multi-Token Prediction",
    port: 9002,
    installed: true,
    description: "针对多 Token 预测优化的高吞吐引擎，长文本解码极快。",
  },
];

export const INITIAL_MODELS: LocalModelItem[] = [
  {
    id: "Qwen3.6-35B-A3B-4bit-DWQ",
    name: "Qwen3.6-35B-A3B-4bit-DWQ",
    engineId: "splash",
    family: "Qwen",
    params: "35B-A3B",
    quant: "4bit",
    sizeGb: 19.3,
    ctx: "131K",
    tps: 94.7,
    status: "loaded",
    tags: ["MoE", "推理", "默认"],
  },
  {
    id: "DeepSeek-R1-Distill-14B",
    name: "DeepSeek-R1-Distill-14B",
    engineId: "splash",
    family: "DeepSeek",
    params: "14B",
    quant: "Q6_K",
    sizeGb: 11.4,
    ctx: "64K",
    tps: 68.2,
    status: "installed",
    tags: ["深度思考", "数学"],
  },
  {
    id: "Gemma-3-27B-it-4bit",
    name: "Gemma-3-27B-it-4bit",
    engineId: "omlx",
    family: "Gemma",
    params: "27B",
    quant: "4bit",
    sizeGb: 16.5,
    ctx: "128K",
    tps: 53.4,
    status: "installed",
    tags: ["多模态", "视觉"],
  },
  {
    id: "Qwen2.5-Coder-32B-Instruct",
    name: "Qwen2.5-Coder-32B-Instruct",
    engineId: "omlx",
    family: "Qwen",
    params: "32B",
    quant: "Q4_K_M",
    sizeGb: 19.8,
    ctx: "64K",
    tps: 46.8,
    status: "installed",
    tags: ["代码", "Agent"],
  },
  {
    id: "Llama-3.3-70B-Instruct-3bit",
    name: "Llama-3.3-70B-Instruct-3bit",
    engineId: "mtplx",
    family: "Llama",
    params: "70B",
    quant: "3bit",
    sizeGb: 29.6,
    ctx: "64K",
    tps: 31.2,
    status: "installed",
    tags: ["通用", "长文"],
  },
  {
    id: "Mistral-Small-3.1-24B",
    name: "Mistral-Small-3.1-24B",
    engineId: "mtplx",
    family: "Mistral",
    params: "24B",
    quant: "4bit",
    sizeGb: 14.9,
    ctx: "128K",
    tps: 61.5,
    status: "available",
    tags: ["工具调用", "快速"],
  },
];

export const INITIAL_SESSIONS: ChatSession[] = [
  {
    id: "sess-gateway",
    title: "重构 gateway 的重试逻辑",
    model: "Qwen3.6-35B-A3B-4bit-DWQ",
    engineId: "splash",
    workspace: "mimi-engine",
    status: "idle",
    updatedAt: "刚刚",
    pinned: true,
    group: "今天",
    messages: [
      {
        id: "m1",
        role: "user",
        content: "帮我检查一下输入框下方的推理强度和模型选择怎么搭配最符合真实 MIMI？",
      },
      {
        id: "m2",
        role: "assistant",
        model: "Qwen3.6-35B-A3B-4bit-DWQ",
        tokensPerSec: 94.7,
        thought:
          "对照真实 MIMI src/pages/Chat.tsx 与 src/components/ModelThinkingPicker.tsx：\n1. Composer.left 放 AttachButton(+) 与可选语音/视频 ComposerToggle；\n2. Composer.right 放分组模型 Select（Splash / oMLX / MTPLX 引擎分组，弹层向上开启）+ 5 档 ReasoningPicker（关闭 / 低 / 中 / 高 / 极高）+ SendButton；\n3. Select 与 ReasoningPicker 弹层均默认 right-0 对齐，不会再向左溢出卡片边界。",
        content:
          "已按真实 MIMI App 1:1 复刻：\n\n• 左侧工具槽：添加附件 `+` + 语音消息开关；\n• 右侧控制槽：模型切换器 Select（Splash / oMLX / MTPLX 引擎分组，旁挂生成参数入口）+ 5 档推理强度（关闭 / 低 / 中 / 高 / 极高）+ 多态发送/停止按钮；\n• 顶栏切换至「概览」可以看到 4 列实时遥测大卡、活跃会话进度与本机接口；点击「设置」可以体验左侧 SidebarNav 多分区配置。",
      },
    ],
  },
  {
    id: "sess-rust",
    title: "把这段 Python 改成 Rust",
    model: "Qwen2.5-Coder-32B-Instruct",
    engineId: "omlx",
    workspace: "mimi-engine",
    status: "needsApproval",
    updatedAt: "18m",
    group: "今天",
    messages: [
      {
        id: "r1",
        role: "user",
        content: "如何让本地网关同时兼容 OpenAI 和 Anthropic 协议？",
      },
      {
        id: "r2",
        role: "assistant",
        model: "Qwen2.5-Coder-32B-Instruct",
        tokensPerSec: 46.8,
        thought: "统一解析 /v1/chat/completions 与 /v1/messages 到内部 IR，再交由同一个 Splash 实例调度。",
        content:
          "在 127.0.0.1:9000 上暴露同一端口即可：\n\n• OpenAI 兼容入口：`http://127.0.0.1:9000/v1`\n• Claude 兼容入口：`http://127.0.0.1:9000`\n\n只需维护一套内部消息结构与 KV 缓存前缀键，两个协议就能共享同一份常驻权重和缓存命中率。",
      },
    ],
  },
  {
    id: "sess-meeting",
    title: "总结这份会议记录",
    model: "Llama-3.3-70B-Instruct-3bit",
    engineId: "mtplx",
    workspace: "midou-ui",
    status: "unread",
    updatedAt: "昨天",
    group: "本周",
    messages: [
      {
        id: "t1",
        role: "user",
        content: "对比一下 Splash、oMLX 和 MTPLX 三个引擎的适用场景。",
      },
      {
        id: "t2",
        role: "assistant",
        model: "Llama-3.3-70B-Instruct-3bit",
        tokensPerSec: 31.2,
        content:
          "• Splash v1.7.6：默认主力，投机解码草稿接受率约 72%，日常对话与代码首选；\n• oMLX v0.8.5：多模态视觉与小参数高频并发；\n• MTPLX v2.13.3：长文本生成与 70B 级多 Token 预测。",
      },
    ],
  },
];

export const ACTIVE_SESSION_ROWS: ActiveSessionRow[] = [
  {
    id: "act-1",
    phase: "prefill",
    protocol: "openai",
    title: "重构 gateway 的重试逻辑",
    model: "Qwen3.6-35B-A3B-4bit-DWQ",
    doneTokens: 12300,
    totalTokens: 26800,
    tps: 3000,
    etaText: "首字约 4.8 s",
  },
  {
    id: "act-2",
    phase: "decode",
    protocol: "openai",
    title: "把这段 Python 改成 Rust",
    model: "Qwen3.6-35B-A3B-4bit-DWQ",
    doneTokens: 820,
    totalTokens: 1000,
    tps: 91.8,
    etaText: "余约 2.1 s",
  },
  {
    id: "act-3",
    phase: "decode",
    protocol: "claude",
    title: "总结这份会议记录",
    model: "Qwen3.6-35B-A3B-4bit-DWQ",
    doneTokens: 820,
    totalTokens: null,
    tps: 42.1,
    etaText: "—",
  },
];

export const RECENT_REQUESTS: RequestLogRow[] = [
  { id: "req-1", protocol: "openai", kind: "api", model: "Qwen4-35B-A3B-GSQ-RCO-GGUF--Q3_K_XL", latencyMs: 95, tokensLabel: "131.6K", ttftLabel: "95 ms", decodeTpsLabel: "263 t/s", ctxLabel: "131.6K", durationLabel: "2.3 s", timeLabel: "11m" },
  { id: "req-2", protocol: "openai", kind: "api", model: "Qwen4-35B-A3B-GSQ-RCO-GGUF--Q3_K_XL", latencyMs: 202, tokensLabel: "131.4K", ttftLabel: "202 ms", decodeTpsLabel: "391 t/s", ctxLabel: "131.4K", durationLabel: "634 ms", timeLabel: "11m" },
  { id: "req-3", protocol: "openai", kind: "chat", model: "Qwen4-35B-A3B-GSQ-RCO-GGUF--Q3_K_XL", latencyMs: 108, tokensLabel: "128.6K", ttftLabel: "108 ms", decodeTpsLabel: "256 t/s", ctxLabel: "128.6K", durationLabel: "8.1 s", timeLabel: "11m" },
  { id: "req-4", protocol: "openai", kind: "api", model: "Qwen4-35B-A3B-GSQ-RCO-GGUF--Q3_K_XL", latencyMs: 226, tokensLabel: "128.4K", ttftLabel: "226 ms", decodeTpsLabel: "429 t/s", ctxLabel: "128.4K", durationLabel: "590 ms", timeLabel: "11m" },
  { id: "req-5", protocol: "claude", kind: "chat", model: "Qwen4-35B-A3B-GSQ-RCO-GGUF--Q3_K_XL", latencyMs: 126, tokensLabel: "127.1K", ttftLabel: "126 ms", decodeTpsLabel: "562 t/s", ctxLabel: "127.1K", durationLabel: "1.2 s", timeLabel: "11m" },
  { id: "req-6", protocol: "openai", kind: "api", model: "Qwen4-35B-A3B-GSQ-RCO-GGUF--Q3_K_XL", latencyMs: 108, tokensLabel: "126.7K", ttftLabel: "108 ms", decodeTpsLabel: "250 t/s", ctxLabel: "126.7K", durationLabel: "1.3 s", timeLabel: "12m" },
  { id: "req-7", protocol: "claude", kind: "chat", model: "DeepSeek-R1-Distill-14B", latencyMs: 142, tokensLabel: "64.2K", ttftLabel: "142 ms", decodeTpsLabel: "188 t/s", ctxLabel: "64.2K", durationLabel: "3.4 s", timeLabel: "14m" },
  { id: "req-8", protocol: "openai", kind: "api", model: "Gemma-3-27B-it-4bit", latencyMs: 118, tokensLabel: "48.8K", ttftLabel: "118 ms", decodeTpsLabel: "152 t/s", ctxLabel: "48.8K", durationLabel: "1.9 s", timeLabel: "18m" },
];

export const DAILY_ACTIVITY_7D: DailyActivityData = {
  labels: ["12/19", "12/20", "12/21", "12/22", "12/23", "12/24", "今天"],
  values: [280, 0, 1880, 740, 0, 1620, 1180],
  totalRequests: 6641,
  totalTokensLabel: "821.3M tok",
};

export const INITIAL_LOGS: EngineLogEntry[] = [
  { id: "l1", level: "INFO", source: "splash", time: "10:04:12", message: "Metal 3 pipeline warm-up complete · Qwen3.6-35B-A3B-4bit-DWQ resident (19.3 GB)" },
  { id: "l2", level: "INFO", source: "gateway", time: "10:04:15", message: "Listening on http://127.0.0.1:9000 (OpenAI /v1 & Anthropic compatible)" },
  { id: "l3", level: "DEBUG", source: "splash", time: "10:05:01", message: "KV cache hit rate 50.2% · speculative draft accept 72.1%" },
  { id: "l4", level: "INFO", source: "gateway", time: "10:05:18", message: "POST /v1/chat/completions 200 OK · 94.7 tok/s · TTFT 418ms" },
  { id: "l5", level: "WARN", source: "omlx", time: "10:05:44", message: "Memory pressure moderate (48.0 / 128 GB), keeping standby models warm" },
  { id: "l6", level: "INFO", source: "gateway", time: "10:06:02", message: "POST /v1/messages 200 OK · claude-compat · 42.1 tok/s" },
];

export const PREFILL_SPARK = [1800, 2150, 2400, 2650, 2820, 2740, 2910, 3040, 2980, 3010];
export const DECODE_SPARK = [78.4, 82.1, 86.5, 84.2, 88.9, 91.2, 90.4, 92.8, 93.6, 94.7];
