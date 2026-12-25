// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useCallback, useMemo, useState } from "react";

import {
  AnimatedNumber,
  Button,
  CopyButton,
  Icon,
  MiniRing,
  Pill,
  Popover,
  PulseDot,
  Segmented,
  Sparkline,
  SwitcherList,
  cx,
  toast,
  useClickOutside,
  useOverlayEscape,
} from "../../src";
import type { RoutePage } from "../router";
import {
  ACTIVE_SESSION_ROWS,
  DECODE_SPARK,
  MIMI_ENGINES,
  PREFILL_SPARK,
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
  onGoChat,
  xray,
  onNavigate,
}: {
  models: LocalModelItem[];
  activeModel: string;
  onSelectModel: (model: LocalModelItem) => void;
  engineRunning: boolean;
  onGoChat: () => void;
  xray: boolean;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | "chat" | "api">("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const menuRef = useClickOutside<HTMLDivElement>(closeMenu);
  useOverlayEscape(menuOpen, closeMenu);

  const currentModel =
    models.find((m) => m.id === activeModel) ?? models[0];
  const currentEngine =
    MIMI_ENGINES.find((e) => e.id === currentModel?.engineId) ?? MIMI_ENGINES[0];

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

  return (
    <div className="code-scroll h-full overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
      <div className="mx-auto max-w-[1060px] space-y-4">
        {/* 顶部模型身份栏（1:1 复刻真实 MIMI 概览页头） */}
        <div className="xray-target flex flex-wrap items-center justify-between gap-4 pb-1">
          <XRayTag
            enabled={xray}
            label="Popover + SwitcherList"
            docId="status-badges"
            aiPrompt="概览页头部使用模型标题触发 Popover + SwitcherList 跨引擎切换模型，右侧配去对话主按钮。"
            onNavigate={onNavigate}
          />
          <div className="flex min-w-0 items-center gap-3.5">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-accent-line/50 bg-accent-soft text-accent"
              aria-hidden="true"
            >
              <Icon name="chip" size={20} />
            </span>
            <div className="min-w-0">
              <div ref={menuRef} className="relative inline-flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="group inline-flex cursor-pointer items-center gap-1.5 text-left text-[20px] font-bold tracking-tight text-ink transition-colors hover:text-accent sm:text-[22px]"
                >
                  <span className="truncate">{currentModel.name}</span>
                  <Icon
                    name="chevronDown"
                    size={15}
                    className={cx(
                      "shrink-0 text-ink3 transition-transform duration-150",
                      menuOpen && "rotate-180 text-accent",
                    )}
                  />
                </button>
                <span className="hidden items-center gap-1.5 text-[12px] font-medium text-ink2 sm:inline-flex">
                  <span className={cx("h-1.5 w-1.5 rounded-full", engineRunning ? "bg-good" : "bg-ink3")} />
                  {engineRunning ? "运行中" : "已停止"}
                </span>

                <Popover
                  open={menuOpen}
                  direction="down"
                  className="absolute left-0 top-[calc(100%+8px)] z-50 w-[330px] p-1.5"
                >
                  <SwitcherList label="切换到模型" groups={switcherGroups} />
                </Popover>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-ink3">
                <span className="inline-flex items-center gap-1 text-ink2">
                  <span
                    className="h-2 w-2 rounded-[2px]"
                    style={{ background: currentEngine.accent }}
                  />
                  {currentEngine.name}
                </span>
                <span>{currentModel.quant}</span>
                <span>{currentModel.sizeGb} GB</span>
                <span>Apple M4 Max</span>
                <span>{engineRunning ? "已运行 2h 0m" : "待机中"}</span>
              </div>
            </div>
          </div>

          <Button variant="secondary" size="sm" icon="chat" onClick={onGoChat}>
            去对话
          </Button>
        </div>

        {/* 4 列精密遥测大卡：统一 4 段行高，所有基线与分割线严格齐平 */}
        <div className="xray-target grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <XRayTag
            enabled={xray}
            label="Sparkline + MiniRing + PulseDot"
            docId="ai-indicators"
            aiPrompt="4 列精密 KPI 大卡：Sparkline（预填充/解码）+ MiniRing（上下文占用）+ PulseDot（请求队列）。"
            onNavigate={onNavigate}
          />

          {/* 预填充 */}
          <div className="surface-card flex flex-col gap-2.5 rounded-[14px] p-4">
            <div className="flex h-[18px] items-center gap-1.5 text-[11.5px] font-medium text-ink2">
              <span>预填充</span>
              {engineRunning ? <span className="text-info">· 实时</span> : null}
            </div>
            <div className="flex h-[38px] items-center justify-between gap-2">
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-[24px] font-bold leading-none tracking-tight text-ink tabular-nums">
                  {engineRunning ? "3.0K" : "—"}
                </span>
                <span className="text-[11px] text-ink3">tok/s</span>
              </div>
              {engineRunning ? (
                <Pill tone="info" className="!py-0.5 !text-[10.5px]">首字 ~8.9 s</Pill>
              ) : null}
            </div>
            <div className="flex h-[32px] items-center">
              <Sparkline
                data={engineRunning ? PREFILL_SPARK : [0, 0, 0, 0, 0]}
                height={32}
                color="var(--info)"
              />
            </div>
            <div className="flex h-[28px] items-center border-t border-line/60 pt-2 text-[11px] text-ink3">
              {engineRunning ? "待处理 26.8K tok" : "引擎未启动"}
            </div>
          </div>

          {/* 解码 */}
          <div className="surface-card flex flex-col gap-2.5 rounded-[14px] p-4">
            <div className="flex h-[18px] items-center gap-1.5 text-[11.5px] font-medium text-ink2">
              <span>解码</span>
              {engineRunning ? <span className="text-good">· 实时</span> : null}
            </div>
            <div className="flex h-[38px] items-center justify-between gap-2">
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-[24px] font-bold leading-none tracking-tight text-ink tabular-nums">
                  {engineRunning ? (
                    <AnimatedNumber value={currentModel.tps} decimals={1} />
                  ) : (
                    "—"
                  )}
                </span>
                <span className="text-[11px] text-ink3">tok/s</span>
              </div>
              {engineRunning ? (
                <Pill tone="good" className="!py-0.5 !text-[10.5px]">↑ 12%</Pill>
              ) : null}
            </div>
            <div className="flex h-[32px] items-center">
              <Sparkline
                data={engineRunning ? DECODE_SPARK : [0, 0, 0, 0, 0]}
                height={32}
                color="var(--good)"
              />
            </div>
            <div className="flex h-[28px] items-center border-t border-line/60 pt-2 text-[11px] text-ink3">
              均值 84.6 tok/s 引擎累计
            </div>
          </div>

          {/* 上下文占用 */}
          <div className="surface-card flex flex-col gap-2.5 rounded-[14px] p-4">
            <div className="flex h-[18px] items-center text-[11.5px] font-medium text-ink2">
              上下文占用
            </div>
            <div className="flex h-[38px] items-center justify-between gap-2">
              <div className="flex min-w-0 items-baseline gap-1.5">
                <span className="font-mono text-[24px] font-bold leading-none tracking-tight text-ink tabular-nums">
                  {engineRunning ? "42%" : "0%"}
                </span>
                <span className="truncate font-mono text-[10.5px] text-ink3 tabular-nums">
                  · 55.0K / 131K
                </span>
              </div>
              <MiniRing value={engineRunning ? 42 : 0} size={36} tone="accent" muted={!engineRunning} />
            </div>
            <div className="flex h-[32px] items-center">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-well">
                <div
                  className="h-full rounded-full bg-accent-fill transition-[width] duration-300"
                  style={{ width: engineRunning ? "42%" : "0%" }}
                />
              </div>
            </div>
            <div className="flex h-[28px] items-center border-t border-line/60 pt-2 text-[11px] text-ink3">
              上限 131K tokens
            </div>
          </div>

          {/* 请求队列 */}
          <div className="surface-card flex flex-col gap-2.5 rounded-[14px] p-4">
            <div className="flex h-[18px] items-center text-[11.5px] font-medium text-ink2">
              请求队列
            </div>
            <div className="flex h-[38px] items-center gap-2">
              <span className="font-mono text-[24px] font-bold leading-none tracking-tight text-ink tabular-nums">
                {engineRunning ? 3 : 0}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] text-ink2">
                个进行中
                <PulseDot color="var(--good)" active={engineRunning} />
              </span>
            </div>
            <div className="flex h-[32px] items-center gap-1.5">
              {(engineRunning ? [1, 1, 1, 0.35] : [0.2, 0.2, 0.2, 0.2]).map((op, i) => (
                <span
                  key={i}
                  className="h-2 flex-1 rounded-full bg-accent-fill"
                  style={{ opacity: op }}
                />
              ))}
            </div>
            <div className="flex h-[28px] items-center border-t border-line/60 pt-2 text-[11px] text-ink3">
              {engineRunning ? "1 个排队 · 最久运行 18.4 s" : "空闲待命中"}
            </div>
          </div>
        </div>

        {/* Row 1：活跃会话 + 运行状态（同一 Grid 行，顶底边严格齐平） */}
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          <div className="surface-card xray-target flex h-full flex-col overflow-hidden rounded-[14px] lg:col-span-8">
            <XRayTag
              enabled={xray}
              inside
              label="活跃会话 Table"
              docId="status-badges"
              aiPrompt="使用 surface-card + 阶段色点 + 协议 Tag + 细进度条呈现实时活跃推理会话。"
              onNavigate={onNavigate}
            />
            <div className="flex h-[48px] shrink-0 items-center gap-2 border-b border-line px-4">
              <span className="text-[13.5px] font-semibold text-ink">活跃会话</span>
              <span className="text-[12px] text-ink3">
                {engineRunning ? `${ACTIVE_SESSION_ROWS.length} 个进行中` : "引擎未运行"}
              </span>
            </div>
            <div className="flex-1 overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12px]">
                <thead>
                  <tr className="border-b border-line/70 text-[10.5px] text-ink3">
                    <th className="w-[68px] px-4 py-2.5 font-medium">阶段</th>
                    <th className="w-[68px] px-2 py-2.5 font-medium">协议</th>
                    <th className="px-2 py-2.5 font-medium">会话</th>
                    <th className="min-w-[148px] px-2 py-2.5 font-medium">进度</th>
                    <th className="w-[90px] px-2 py-2.5 text-right font-medium">速率</th>
                    <th className="w-[92px] px-4 py-2.5 text-right font-medium">剩余</th>
                  </tr>
                </thead>
                <tbody>
                  {ACTIVE_SESSION_ROWS.map((row) => {
                    const pct = row.totalTokens
                      ? Math.min(100, Math.round((row.doneTokens / row.totalTokens) * 100))
                      : null;
                    return (
                      <tr
                        key={row.id}
                        className="border-b border-line/50 transition-colors last:border-b-0 hover:bg-well/40"
                      >
                        <td className="whitespace-nowrap px-4 py-3">
                          <span
                            className={cx(
                              "inline-flex items-center gap-1.5 text-[11.5px] font-medium",
                              row.phase === "prefill" ? "text-info" : "text-good",
                            )}
                          >
                            <span
                              className={cx(
                                "h-1.5 w-1.5 rounded-full",
                                row.phase === "prefill" ? "bg-info" : "bg-good",
                              )}
                            />
                            {row.phase === "prefill" ? "预填" : "解码"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-2 py-3">
                          <span
                            className={cx(
                              "inline-flex w-[52px] justify-center rounded-[5px] py-0.5 font-mono text-[10px] font-medium",
                              row.protocol === "openai"
                                ? "bg-info/12 text-info"
                                : "bg-accent-soft text-accent",
                            )}
                          >
                            {row.protocol}
                          </span>
                        </td>
                        <td className="px-2 py-3">
                          <div className="font-medium text-ink">{row.title}</div>
                          <div className="font-mono text-[10.5px] text-ink3">{row.model}</div>
                        </td>
                        <td className="px-2 py-3">
                          <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-ink2 tabular-nums">
                            <span>
                              {row.totalTokens
                                ? `${fmtTokens(row.doneTokens)} / ${fmtTokens(row.totalTokens)} tok`
                                : `已生成 ${row.doneTokens} tok`}
                            </span>
                            {pct !== null ? <span className="shrink-0">{pct}%</span> : null}
                          </div>
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-well">
                            <div
                              className={cx(
                                "h-full rounded-full",
                                row.phase === "prefill" ? "bg-info" : "bg-good",
                              )}
                              style={{ width: `${pct ?? 56}%` }}
                            />
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-2 py-3 text-right font-mono text-ink tabular-nums">
                          {row.tps >= 1000 ? `${(row.tps / 1000).toFixed(1)}K` : row.tps.toFixed(1)} tok/s
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-ink3 tabular-nums">
                          {row.etaText}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="surface-card flex h-full flex-col rounded-[14px] lg:col-span-4">
            <div className="flex h-[48px] shrink-0 items-center justify-between border-b border-line px-4">
              <span className="text-[13.5px] font-semibold text-ink">运行状态</span>
              <span className="font-mono text-[11px] text-ink3">
                {currentEngine.name} {currentEngine.version}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-3.5 p-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-[12px]">
                  <span className="text-ink2">内存占用</span>
                  <span className="font-mono font-semibold text-ink tabular-nums">48.0 GB / 128 GB</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-well">
                  <div className="h-full w-[38%] rounded-full bg-accent-fill" />
                </div>
                <div className="text-right font-mono text-[10.5px] text-ink3 tabular-nums">峰值 56.0 GB</div>
              </div>

              <div className="space-y-1.5 border-t border-line/60 pt-3">
                <div className="flex justify-between text-[12px]">
                  <span className="text-ink2">KV 缓存命中</span>
                  <span className="font-mono font-semibold text-ink tabular-nums">50%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-well">
                  <div className="h-full w-[50%] rounded-full bg-good" />
                </div>
              </div>

              <div className="space-y-2 border-t border-line/60 pt-3 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="text-ink2">引擎端口</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-ink tabular-nums">
                    127.0.0.1:{currentEngine.port}
                    <CopyButton text={`127.0.0.1:${currentEngine.port}`} size="iconXs" label="复制端口" />
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink2">请求队列</span>
                  <span className="font-mono text-ink tabular-nums">3 活跃 · 1 排队</span>
                </div>
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between">
                    <span className="text-ink2">草稿接受率</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">72%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-well">
                    <div className="h-full w-[72%] rounded-full bg-good" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2：最近请求 + 本机接口（同一 Grid 行，顶底边严格齐平） */}
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          <div className="surface-card flex h-full flex-col overflow-hidden rounded-[14px] lg:col-span-8">
            <div className="flex h-[50px] shrink-0 items-center justify-between gap-2 border-b border-line px-4">
              <span className="text-[13.5px] font-semibold text-ink">最近请求</span>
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
            <div className="flex-1 divide-y divide-line/50">
              {filteredRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex h-[42px] items-center justify-between gap-3 px-4 text-[12px] transition-colors hover:bg-well/40"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-good/80" />
                    <span
                      className={cx(
                        "inline-flex w-[54px] shrink-0 justify-center rounded-[5px] py-0.5 font-mono text-[10px] font-medium",
                        req.protocol === "openai"
                          ? "bg-info/12 text-info"
                          : "bg-accent-soft text-accent",
                      )}
                    >
                      {req.protocol}
                    </span>
                    <span className="truncate font-mono text-ink">{req.model}</span>
                  </div>
                  <div className="flex shrink-0 items-center font-mono text-[11.5px] tabular-nums">
                    <span className="w-[62px] text-right text-ink3">{req.latencyMs} ms</span>
                    <span className="w-[54px] text-right font-medium text-ink2">{req.tokensLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card flex h-full flex-col rounded-[14px] lg:col-span-4">
            <div className="flex h-[50px] shrink-0 items-center border-b border-line px-4">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                <span>本机接口</span>
                <span className={cx("text-[11.5px] font-medium", engineRunning ? "text-good" : "text-ink3")}>
                  · {engineRunning ? "运行中" : "已停止"}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-4">
              {[
                { label: "OpenAI", url: `http://127.0.0.1:${currentEngine.port}/v1` },
                { label: "Claude", url: `http://127.0.0.1:${currentEngine.port}` },
              ].map((ep) => (
                <div
                  key={ep.label}
                  className="flex h-[42px] items-center justify-between gap-2 rounded-[9px] border border-line bg-well/65 px-3"
                >
                  <div className="flex min-w-0 items-center">
                    <span className="w-[52px] shrink-0 text-[11.5px] font-semibold text-ink2">
                      {ep.label}
                    </span>
                    <span className="truncate font-mono text-[11px] text-ink">
                      {ep.url}
                    </span>
                  </div>
                  <CopyButton text={ep.url} size="iconXs" label={`复制 ${ep.label} 接口`} />
                </div>
              ))}

              <p className="mt-auto pt-1 text-[11.5px] leading-relaxed text-ink3">
                同一端口兼容 OpenAI 与 Anthropic 协议，无需 API Key。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
