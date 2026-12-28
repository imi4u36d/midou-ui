// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

export type ThinkingLevel = "off" | "low" | "medium" | "high" | "xhigh";

export interface ThinkingLevelItem {
  id: ThinkingLevel;
  label: string;
  description: string;
}

export const MIMI_THINKING_LEVELS: readonly ThinkingLevelItem[] = [
  { id: "off", label: "关闭", description: "关闭思考，直接作答" },
  { id: "low", label: "低", description: "轻度推理，快速响应" },
  { id: "medium", label: "中", description: "均衡深度与速度" },
  { id: "high", label: "高", description: "深度推理，适合难题" },
  { id: "xhigh", label: "极高", description: "极致思考，全力推演" },
] as const;

export interface EngineItem {
  id: "splash" | "omlx" | "mtplx";
  name: string;
  accent: string;
}

export const MIMI_ENGINES: EngineItem[] = [
  { id: "splash", name: "Splash", accent: "var(--accent-fill)" },
  { id: "omlx", name: "oMLX", accent: "var(--info)" },
  { id: "mtplx", name: "MTPLX", accent: "var(--good)" },
];

export interface LocalModelItem {
  id: string;
  name: string;
  engineId: "splash" | "omlx" | "mtplx";
  quant: string;
  status: "loaded" | "installed" | "available";
}

export const INITIAL_MODELS: LocalModelItem[] = [
  {
    id: "Qwen3.6-35B-A3B-4bit-DWQ",
    name: "Qwen3.6-35B-A3B-4bit-DWQ",
    engineId: "splash",
    quant: "4bit",
    status: "loaded",
  },
  {
    id: "DeepSeek-R1-Distill-14B",
    name: "DeepSeek-R1-Distill-14B",
    engineId: "splash",
    quant: "Q6_K",
    status: "installed",
  },
  {
    id: "Gemma-3-27B-it-4bit",
    name: "Gemma-3-27B-it-4bit",
    engineId: "omlx",
    quant: "4bit",
    status: "installed",
  },
  {
    id: "Qwen2.5-Coder-32B-Instruct",
    name: "Qwen2.5-Coder-32B-Instruct",
    engineId: "omlx",
    quant: "Q4_K_M",
    status: "installed",
  },
  {
    id: "Llama-3.3-70B-Instruct-3bit",
    name: "Llama-3.3-70B-Instruct-3bit",
    engineId: "mtplx",
    quant: "3bit",
    status: "installed",
  },
  {
    id: "Mistral-Small-3.1-24B",
    name: "Mistral-Small-3.1-24B",
    engineId: "mtplx",
    quant: "4bit",
    status: "available",
  },
];