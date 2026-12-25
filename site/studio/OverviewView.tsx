// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
  AnimatedNumber,
  BarChart,
  Button,
  Icon,
  MiniRing,
  Popover,
  ScrollArea,
  Segmented,
  SwitcherList,
  copyText,
  cx,
  easings,
  toast,
  useClickOutside,
  useOverlayEscape,
} from "../../src";
import type { RoutePage } from "../router";
import {
  ACTIVE_SESSION_ROWS,
  DAILY_ACTIVITY_7D,
  MIMI_ENGINES,
  RECENT_REQUESTS,
  type LocalModelItem,
} from "./studioData";
import { XRayTag } from "./XRayTag";

function fmtTokens(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export function OverviewView({
  models,
  activeModel,
  onSelectModel,
  engineRunning,
  liveTps,
  onGoChat,
  xray,
  onNavigate,
}: {
  models: LocalModelItem[];
  activeModel: string;
  onSelectModel: (model: LocalModelItem) => void;
  engineRunning: boolean;
  liveTps?: number;
  liveDecodeSpark?: number[];
  livePrefillSpark?: number[];
  onGoChat: () => void;
  xray: boolean;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | "chat" | "api">("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showActiveMock, setShowActiveMock] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const menuRef = useClickOutside<HTMLDivElement>(closeMenu);
  useOverlayEscape(menuOpen, closeMenu);

  const currentModel = models.find((m) => m.id === activeModel) ?? models[0];
  const currentEngine =
    MIMI_ENGINES.find((e) => e.id === currentModel?.engineId) ?? MIMI_ENGINES[0];
  const displayedTps = liveTps ?? currentModel.tps;

  const switcherGroups = useMemo(
    () =>
      MIMI_ENGINES.map((engine) => ({
        key: engine.id,
        icon: (
          <span
            className="inline-block h-2.5 w-2.5 rounded-[3px]"
            style={{ background: engine.accent }}
          />
        ),
        name: engine.name,
        badge: currentEngine.id === engine.id ? "当前" : undefined,
        rows: models
          .filter((m) => m.engineId === engine.id && m.status !== "available")
          .map((m) => ({
            key: `${engine.id}:${m.id}`,
            label: m.name,
            meta: (
              <span className="shrink-0 font-mono text-[10px] text-ink3">
                {m.quant} · {m.sizeGb} GB
              </span>
            ),
            selected: m.id === currentModel.id,
            onSelect: () => {
              onSelectModel(m);
              closeMenu();
              toast.success("已切换常驻模型", `${m.name} (${engine.name})`);
            },
          })),
      })).filter((g) => g.rows.length > 0),
    [models, currentEngine.id, currentModel.id, onSelectModel, closeMenu],
  );

  const filteredRequests = useMemo(() => {
    if (filter === "all") return RECENT_REQUESTS;
    return RECENT_REQUESTS.filter((r) => r.kind === filter);
  }, [filter]);

  const handleCopyEndpoint = async (label: string, url: string) => {
    await copyText(url);
    toast.success(`已复制 ${label} 接口`, url);
  };

  return (
    <ScrollArea className="h-full" fade="vertical" fadeSize={18} size="sm">
      <div className="mx-auto max-w-[1180px] space-y-3.5 p-4 sm:p-5">
        {/* 1. 顶部模型身份横卡（1:1 复刻真实 MIMI 概览页头） */}
        <div className="surface-card xray-target flex flex-wrap items-center justify-between gap-4 rounded-[16px] px-4 py-3.5 sm:px-5">
          <XRayTag
            enabled={xray}
            label="SurfaceCard + Popover + SwitcherList"
            docId="card-system"
            aiPrompt="顶部模型身份卡：左侧引擎图标 + 模型全名 + 状态行，右侧主按钮「去对话」+ 次按钮「切换模型」触发 Popover + SwitcherList。"
            onNavigate={onNavigate}
          />
          <div className="flex min-w-0 flex-1 items-center gap-3.5">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-info/30 bg-info/12 text-info"
              aria-hidden="true"
            >
              <Icon name="chip" size={22} weight="fill" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[17px] font-bold tracking-tight text-ink sm:text-[19px]">
                {currentModel.name}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-ink3">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink2">
                  <span
                    className="h-2 w-2 rounded-[2px]"
                    style={{ background: currentEngine.accent }}
                  />
                  {currentEngine.name}
                </span>
                <span>·</span>
                <span className="font-mono">{currentModel.sizeGb} GB</span>
                <span>·</span>
                <span>Apple M5 Max</span>
                <span>·</span>
                <span
                  className={cx(
                    "inline-flex items-center gap-1 font-medium",
                    engineRunning ? "text-good" : "text-ink3",
                  )}
                >
                  <span
                    className={cx(
                      "h-1.5 w-1.5 rounded-full",
                      engineRunning ? "bg-good" : "bg-ink3",
                    )}
                  />
                  {engineRunning ? "已运行 47m" : "待机中"}
                </span>
              </div>
            </div>
          </div>

          <div ref={menuRef} className="relative flex shrink-0 items-center gap-2">
            <Button variant="primary" size="sm" icon="chat" onClick={onGoChat}>
              去对话
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon="models"
              onClick={() => setMenuOpen((v) => !v)}
            >
              切换模型
            </Button>
            <Popover
              open={menuOpen}
              direction="down"
              className="absolute right-0 top-[calc(100%+8px)] z-50 w-[330px] p-1.5"
            >
              <SwitcherList label="切换到模型" groups={switcherGroups} />
            </Popover>
          </div>
        </div>

        {/* 2. 5 列 KPI 遥测行（统一 h-[116px]，严格齐平） */}
        <div className="xray-target grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          <XRayTag
            enabled={xray}
            label="5× KPI + AnimatedNumber + MiniRing"
            docId="charts"
            aiPrompt="5 列等高遥测 KPI 行：预填充速率、解码速率、上下文占用、内存占用、KV 缓存命中率，后三项右侧配 MiniRing。"
            onNavigate={onNavigate}
          />

          {/* 预填充速率 */}
          <div className="surface-card flex h-[116px] flex-col justify-between rounded-[14px] p-4">
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink2">
              <Icon name="bolt" size={14} className="text-accent" />
              <span className="truncate">预填充速率</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-[26px] font-bold leading-none tracking-tight text-ink tabular-nums">
                {engineRunning ? "2.1K" : "—"}
              </span>
              <span className="text-[11px] text-ink3">tok/s</span>
            </div>
          </div>

          {/* 解码速率 */}
          <div className="surface-card flex h-[116px] flex-col justify-between rounded-[14px] p-4">
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink2">
              <Icon name="pulse" size={14} className="text-accent" />
              <span className="truncate">解码速率</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-[26px] font-bold leading-none tracking-tight text-ink tabular-nums">
                {engineRunning ? (
                  <AnimatedNumber value={displayedTps} decimals={0} />
                ) : (
                  "—"
                )}
              </span>
              <span className="text-[11px] text-ink3">tok/s</span>
            </div>
          </div>

          {/* 上下文占用 */}
          <div className="surface-card flex h-[116px] flex-col justify-between rounded-[14px] p-4">
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink2">
              <Icon name="book" size={14} className="text-accent" />
              <span className="truncate">上下文占用</span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono text-[24px] font-bold leading-none tracking-tight text-ink tabular-nums">
                  {engineRunning ? "21%" : "0%"}
                </div>
                <div className="mt-1.5 truncate font-mono text-[10.5px] text-ink3 tabular-nums">
                  {engineRunning ? "218.5K / 1M" : "0 / 1M"}
                </div>
              </div>
              <MiniRing
                value={engineRunning ? 21 : 0}
                size={40}
                tone="accent"
                muted={!engineRunning}
              />
            </div>
          </div>

          {/* 内存占用 */}
          <div className="surface-card flex h-[116px] flex-col justify-between rounded-[14px] p-4">
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink2">
              <Icon name="chip" size={14} className="text-accent" />
              <span className="truncate">内存占用</span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-[20px] font-bold leading-none tracking-tight text-ink tabular-nums">
                    45.9 GB
                  </span>
                  <span className="hidden truncate font-mono text-[10px] text-ink3 2xl:inline">
                    / 128 GB
                  </span>
                </div>
                <div className="mt-1.5 truncate font-mono text-[10.5px] text-ink3 tabular-nums">
                  引擎占用 279.1 MB
                </div>
              </div>
              <MiniRing value={36} size={40} tone="accent" />
            </div>
          </div>

          {/* KV 缓存 */}
          <div className="surface-card flex h-[116px] flex-col justify-between rounded-[14px] p-4">
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink2">
              <Icon name="spark" size={14} className="text-accent" />
              <span className="truncate">KV 缓存</span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono text-[24px] font-bold leading-none tracking-tight text-ink tabular-nums">
                  {engineRunning ? "99%" : "—"}
                </div>
                <div className="mt-1.5 truncate text-[10.5px] text-ink3">
                  引擎实时命中率
                </div>
              </div>
              <MiniRing
                value={engineRunning ? 99 : 0}
                size={40}
                tone="accent"
                muted={!engineRunning}
              />
            </div>
          </div>
        </div>

        {/* 3. 中部行：活跃会话（左 7） + 系统状态（右 5） */}
        <div className="grid grid-cols-1 items-stretch gap-3.5 lg:grid-cols-12">
          {/* 活跃会话 */}
          <div className="surface-card xray-target flex h-full flex-col rounded-[14px] p-4 lg:col-span-7">
            <XRayTag
              enabled={xray}
              inside
              label="活跃会话（待命 / 实时态）"
              docId="scroll-area"
              aiPrompt="左侧 7 列活跃会话卡：固定高度内凹视口，无请求时展示居中待命空态，有请求时使用 ScrollArea 滚动显示进度条。"
              onNavigate={onNavigate}
            />
            <div className="mb-3 flex h-[28px] shrink-0 items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-[13.5px] font-semibold text-ink">活跃会话</span>
                <span className="text-[11.5px] text-ink3">
                  {showActiveMock && engineRunning
                    ? `${ACTIVE_SESSION_ROWS.length} 个进行中`
                    : "待命"}
                </span>
              </div>
              <Segmented<"standby" | "active">
                size="sm"
                value={showActiveMock ? "active" : "standby"}
                onChange={(v) => setShowActiveMock(v === "active")}
                options={[
                  { value: "standby", label: "待命" },
                  { value: "active", label: "模拟请求" },
                ]}
              />
            </div>

            <div className="craft-recess h-[236px] overflow-hidden rounded-[12px]">
              <AnimatePresence mode="wait" initial={false}>
                {!showActiveMock || !engineRunning ? (
                  <motion.div
                    key="standby"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16, ease: easings.smooth }}
                    className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center"
                  >
                    <Icon name="pulse" size={20} className="text-ink3/55" />
                    <div className="text-[12.5px] font-medium text-ink2">
                      {engineRunning
                        ? "暂无进行中的请求，等待对话或接口调用"
                        : "引擎当前已停止，点击右上角启动引擎"}
                    </div>
                    <div className="font-mono text-[11px] text-ink3 tabular-nums">
                      今日 1003 次请求 · 167.8M tok · 127.0.0.1:{currentEngine.port}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="active"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16, ease: easings.smooth }}
                    className="h-full"
                  >
                    <ScrollArea className="h-full" size="sm" fade="vertical">
                      <div className="divide-y divide-line/60 px-3">
                        {ACTIVE_SESSION_ROWS.map((row) => {
                          const pct = row.totalTokens
                            ? Math.min(100, Math.round((row.doneTokens / row.totalTokens) * 100))
                            : 56;
                          return (
                            <div
                              key={row.id}
                              className="flex items-center justify-between gap-3 py-3 text-[12px]"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={cx(
                                      "h-1.5 w-1.5 shrink-0 rounded-full",
                                      row.phase === "prefill" ? "bg-info" : "bg-good",
                                    )}
                                  />
                                  <span
                                    className={cx(
                                      "rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] font-medium",
                                      row.protocol === "openai"
                                        ? "bg-info/12 text-info"
                                        : "bg-accent-soft text-accent",
                                    )}
                                  >
                                    {row.protocol}
                                  </span>
                                  <span className="truncate font-medium text-ink">{row.title}</span>
                                </div>
                                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface">
                                  <div
                                    className={cx(
                                      "h-full rounded-full",
                                      row.phase === "prefill" ? "bg-info" : "bg-good",
                                    )}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                              <div className="shrink-0 text-right font-mono tabular-nums">
                                <div className="text-[11.5px] font-semibold text-ink">
                                  {row.tps >= 1000 ? `${(row.tps / 1000).toFixed(1)}K` : row.tps.toFixed(1)} t/s
                                </div>
                                <div className="text-[10.5px] text-ink3">
                                  {row.totalTokens
                                    ? `${fmtTokens(row.doneTokens)} / ${fmtTokens(row.totalTokens)}`
                                    : row.etaText}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* 系统状态 */}
          <div className="surface-card flex h-full flex-col justify-between rounded-[14px] p-4 lg:col-span-5">
            <div>
              <div className="mb-3 flex h-[28px] items-center">
                <span className="text-[13.5px] font-semibold text-ink">系统状态</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { icon: "cpu" as const, label: "CPU 占用", val: "11", unit: "%" },
                  { icon: "gauge" as const, label: "GPU 占用", val: "57", unit: "%" },
                  { icon: "thermometer" as const, label: "CPU 温度", val: "54", unit: "°C" },
                  { icon: "thermometer" as const, label: "GPU 温度", val: "52", unit: "°C" },
                ].map((tile) => (
                  <div
                    key={tile.label}
                    className="craft-recess flex flex-col justify-between gap-2 rounded-[11px] px-3.5 py-3"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink3">
                      <Icon name={tile.icon} size={13} />
                      {tile.label}
                    </div>
                    <div className="flex items-baseline gap-1 font-mono tabular-nums">
                      <span className="text-[20px] font-bold leading-none text-ink">
                        {tile.val}
                      </span>
                      <span className="text-[11px] text-ink3">{tile.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-line/70 pt-3">
              {[
                { label: "OpenAI", url: `http://127.0.0.1:${currentEngine.port}/v1` },
                { label: "Claude", url: `http://127.0.0.1:${currentEngine.port}` },
              ].map((ep) => (
                <button
                  key={ep.label}
                  type="button"
                  onClick={() => void handleCopyEndpoint(ep.label, ep.url)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] px-2 py-1 text-left transition-colors hover:bg-well/65"
                  title={`点击复制 ${ep.label} 接口地址`}
                >
                  <span className="text-[11.5px] font-medium text-ink3 group-hover:text-ink2">
                    {ep.label}
                  </span>
                  <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[11.5px] text-ink2 group-hover:text-accent">
                    <span className="truncate">{ep.url}</span>
                    <Icon
                      name="copy"
                      size={11}
                      className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. 底部行：最近请求（左 7） + 近 7 日活跃（右 5） */}
        <div className="grid grid-cols-1 items-stretch gap-3.5 lg:grid-cols-12">
          {/* 最近请求 */}
          <div className="surface-card xray-target flex h-full flex-col overflow-hidden rounded-[14px] p-4 lg:col-span-7">
            <XRayTag
              enabled={xray}
              inside
              label="ScrollArea + 最近请求 Table"
              docId="scroll-area"
              aiPrompt="使用 ScrollArea 包裹 6 列最近请求表（模型/首字/解码/上下文/耗时/时间），右侧配 Segmented(全部/对话/接口)。"
              onNavigate={onNavigate}
            />
            <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-[13.5px] font-semibold text-ink">最近请求</span>
                <span className="text-[11.5px] text-ink3">100 条记录</span>
              </div>
              <Segmented
                size="sm"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: "all", label: "全部" },
                  { value: "chat", label: "对话" },
                  { value: "api", label: "接口" },
                ]}
              />
            </div>

            <ScrollArea maxHeight={252} size="sm" fade="vertical" scrollbarVisibility="auto">
              <div className="overflow-x-auto pr-2">
                <table className="w-full min-w-[540px] border-collapse text-left text-[11.5px]">
                  <thead>
                    <tr className="border-b border-line/70 text-[10.5px] text-ink3">
                      <th className="py-2 pl-1 pr-2 font-medium">模型</th>
                      <th className="w-[62px] px-2 py-2 text-right font-medium">首字</th>
                      <th className="w-[66px] px-2 py-2 text-right font-medium">解码</th>
                      <th className="w-[62px] px-2 py-2 text-right font-medium">上下文</th>
                      <th className="w-[60px] px-2 py-2 text-right font-medium">耗时</th>
                      <th className="w-[46px] py-2 pl-2 pr-1 text-right font-medium">时间</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/45">
                    {filteredRequests.map((req) => (
                      <tr
                        key={req.id}
                        className="transition-colors hover:bg-well/45"
                      >
                        <td className="max-w-[230px] py-2.5 pl-1 pr-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-good" />
                            <span
                              className={cx(
                                "inline-flex w-[48px] shrink-0 justify-center rounded-[5px] py-0.5 font-mono text-[10px] font-medium",
                                req.protocol === "openai"
                                  ? "bg-info/12 text-info"
                                  : "bg-accent-soft text-accent",
                              )}
                            >
                              {req.protocol}
                            </span>
                            <span className="truncate font-mono text-ink">
                              {req.model}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-2 py-2.5 text-right font-mono text-ink3 tabular-nums">
                          {req.ttftLabel}
                        </td>
                        <td className="whitespace-nowrap px-2 py-2.5 text-right font-mono font-semibold text-ink tabular-nums">
                          {req.decodeTpsLabel}
                        </td>
                        <td className="whitespace-nowrap px-2 py-2.5 text-right font-mono text-ink3 tabular-nums">
                          {req.ctxLabel}
                        </td>
                        <td className="whitespace-nowrap px-2 py-2.5 text-right font-mono text-ink3 tabular-nums">
                          {req.durationLabel}
                        </td>
                        <td className="whitespace-nowrap py-2.5 pl-2 pr-1 text-right font-mono text-ink3 tabular-nums">
                          {req.timeLabel}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ScrollArea>
          </div>

          {/* 近 7 日活跃 */}
          <div className="surface-card xray-target flex h-full flex-col rounded-[14px] p-4 lg:col-span-5">
            <XRayTag
              enabled={xray}
              inside
              label="BarChart（近 7 日活跃）"
              docId="charts"
              aiPrompt="使用 midou-ui 纯 SVG BarChart（showGrid={false} showLegend={false}）呈现近 7 日请求活跃柱状图。"
              onNavigate={onNavigate}
            />
            <div className="mb-3 flex shrink-0 flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-[13.5px] font-semibold text-ink">近 7 日活跃</span>
                <span className="font-mono text-[11px] text-ink3 tabular-nums">
                  共 {DAILY_ACTIVITY_7D.totalRequests} 次 · {DAILY_ACTIVITY_7D.totalTokensLabel}
                </span>
              </div>
            </div>

            <div className="flex flex-1 items-end pt-2">
              <BarChart
                labels={DAILY_ACTIVITY_7D.labels}
                series={[
                  {
                    key: "requests",
                    label: "请求数",
                    data: DAILY_ACTIVITY_7D.values,
                    color: "var(--accent-fill)",
                  },
                ]}
                height={224}
                showGrid={false}
                showLegend={false}
                unit="次"
              />
            </div>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}
