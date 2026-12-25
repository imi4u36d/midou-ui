// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useState } from "react";

import {
  Button,
  Icon,
  MenuBarPanel,
  Pill,
  Segmented,
  Switch,
  TrayActionButton,
  TrayActionGrid,
  TrayHeader,
  TrayMetricTile,
  TraySessionList,
  TraySessionRow,
  TrayTrendCard,
  copyText,
  cx,
  toast,
  useClickOutside,
  useOverlayEscape,
} from "../../src";
import type { RoutePage } from "../router";
import { ChatView } from "../studio/ChatView";
import { OverviewView } from "../studio/OverviewView";
import { SettingsView } from "../studio/SettingsView";
import {
  ACTIVE_SESSION_ROWS,
  DECODE_SPARK,
  INITIAL_MODELS,
  INITIAL_SESSIONS,
  PREFILL_SPARK,
  type ChatMessage,
  type ChatSession,
  type LocalModelItem,
  type StudioView,
  type ThinkingLevel,
} from "../studio/studioData";
import { XRayTag } from "../studio/XRayTag";

export function AppStudioPage({
  initialView,
  onNavigate,
}: {
  initialView?: string;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const [view, setView] = useState<StudioView>(() => {
    if (initialView === "chat" || initialView === "settings" || initialView === "overview") {
      return initialView;
    }
    if (initialView === "models") return "settings";
    return "overview";
  });
  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string>(INITIAL_SESSIONS[0].id);
  const [models, setModels] = useState<LocalModelItem[]>(INITIAL_MODELS);
  const [activeModel, setActiveModel] = useState<string>(INITIAL_MODELS[0].id);
  const [thinking, setThinking] = useState<ThinkingLevel>("medium");
  const [engineRunning, setEngineRunning] = useState(true);
  const [statusHover, setStatusHover] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const [trayCopied, setTrayCopied] = useState(false);
  const [xray, setXray] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [clock, setClock] = useState("10:06");

  const trayRef = useClickOutside<HTMLDivElement>(() => setTrayOpen(false));
  useOverlayEscape(trayOpen, () => setTrayOpen(false));

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setClock(
        `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      );
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (initialView === "overview" || initialView === "chat" || initialView === "settings") {
      setView(initialView);
    }
  }, [initialView]);

  const currentModelObj = models.find((m) => m.id === activeModel) ?? models[0];

  const handleSelectModel = (model: LocalModelItem) => {
    setActiveModel(model.id);
    setModels((list) =>
      list.map((m) => ({
        ...m,
        status: m.id === model.id ? "loaded" : m.status === "loaded" ? "installed" : m.status,
      })),
    );
  };

  const handleUpdateMessages = (
    sessionId: string,
    updater: (prev: ChatMessage[]) => ChatMessage[],
  ) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, messages: updater(s.messages), updatedAt: "刚刚" } : s)),
    );
  };

  const handleNewSession = () => {
    const id = `sess-${Date.now()}`;
    const created: ChatSession = {
      id,
      title: `新对话 ${sessions.length + 1}`,
      model: activeModel,
      engineId: currentModelObj.engineId,
      updatedAt: "刚刚",
      group: "今天",
      messages: [
        {
          id: `welcome-${id}`,
          role: "assistant",
          model: activeModel,
          content: `你好！我是运行在 MIMI Studio 中的 ${activeModel}。可以直接在下方切换模型、调整 5 档推理强度（关闭 / 低 / 中 / 高 / 极高），或切回顶部「概览」查看实时遥测大卡。`,
        },
      ],
    };
    setSessions((prev) => [created, ...prev]);
    setActiveSessionId(id);
    setView("chat");
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (id === activeSessionId && next[0]) setActiveSessionId(next[0].id);
      return next;
    });
  };

  const handleCopyGateway = async () => {
    await copyText("http://127.0.0.1:9000/v1");
    setTrayCopied(true);
    toast.success("已复制本机接口", "http://127.0.0.1:9000/v1");
    window.setTimeout(() => setTrayCopied(false), 1800);
  };

  return (
    <div className={cx("space-y-4", fullscreen && "fixed inset-0 z-50 flex flex-col bg-canvas p-3 sm:p-4")}>
      {/* 顶部体验控制条 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-line bg-surface/80 px-4 py-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-accent-soft text-accent">
            <Icon name="sparkles" size={16} weight="fill" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[15px] font-bold tracking-tight text-ink">
                MIMI Studio — 1:1 复刻真实 MIMI App
              </h1>
              <Pill tone="accent" dot>100% midou-ui 构建</Pill>
            </div>
            <p className="text-[12px] text-ink3">
              还原真实 52px 极简顶栏、概览遥测大卡、推开式对话历史、5 档推理强度与 2×2 菜单栏托盘。
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex h-[30px] cursor-pointer items-center gap-2 rounded-[8px] border border-line bg-well/70 px-3 text-[12px] font-medium text-ink">
            <Icon name="eye" size={13.5} className={xray ? "text-accent" : "text-ink3"} />
            X-Ray 组件透视
            <Switch checked={xray} onChange={setXray} />
          </label>
          <Button
            size="sm"
            variant="secondary"
            icon={fullscreen ? "close" : "external"}
            onClick={() => setFullscreen((v) => !v)}
          >
            {fullscreen ? "退出全屏" : "沉浸全屏"}
          </Button>
          <Button size="sm" variant="soft" icon="code" onClick={() => onNavigate("ai")}>
            复制同款配方
          </Button>
        </div>
      </div>

      {/* macOS 桌面模拟舞台 */}
      <div
        className={cx(
          "desktop-stage flex flex-col",
          xray && "xray-active",
          fullscreen ? "min-h-0 flex-1" : "min-h-[730px]",
        )}
      >
        {/* 模拟 macOS 顶部菜单栏 */}
        <div className="macos-menubar relative z-30 flex h-[32px] shrink-0 items-center justify-between px-4 text-[12px] font-medium text-ink select-none">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Icon name="sparkles" size={13} weight="fill" className="text-accent" />
              MIMI
            </span>
            <span className="hidden text-ink2 sm:inline">文件</span>
            <span className="hidden text-ink2 sm:inline">对话</span>
            <span className="hidden text-ink2 sm:inline">模型</span>
            <span className="hidden text-ink2 sm:inline">窗口</span>
          </div>

          <div ref={trayRef} className="relative flex items-center gap-3">
            <span className="hidden font-mono text-[11px] text-ink2 sm:inline">
              {engineRunning ? `${currentModelObj.tps.toFixed(1)} tok/s` : "IDLE"}
            </span>
            <button
              type="button"
              onClick={() => setTrayOpen((v) => !v)}
              className={cx(
                "flex cursor-pointer items-center gap-1.5 rounded-[6px] px-2 py-0.5 transition-colors",
                trayOpen ? "bg-accent-soft text-accent" : "hover:bg-ink/10 text-ink",
              )}
            >
              <span className={cx("h-1.5 w-1.5 rounded-full", engineRunning ? "bg-good" : "bg-ink3")} />
              <Icon name="cpu" size={13.5} />
              <span className="text-[11px] font-semibold">托盘浮窗</span>
            </button>
            <span className="font-mono text-[11.5px] text-ink2">{clock}</span>

            {/* 1:1 复刻真实 MIMI Panel.tsx 托盘浮窗 */}
            {trayOpen ? (
              <div className="absolute right-0 top-[30px] z-50">
                <MenuBarPanel width={364} glow={engineRunning} caret open>
                  <TrayHeader
                    title="Splash"
                    status={engineRunning ? "运行中" : "已停止"}
                    statusTone={engineRunning ? "good" : "neutral"}
                    pulse={engineRunning}
                    subtitle={activeModel}
                  />
                  <TrayActionGrid cols={2} className="gap-1.5">
                    <TrayActionButton
                      icon="external"
                      label="显示主窗口"
                      variant="accent"
                      onClick={() => setTrayOpen(false)}
                    />
                    <TrayActionButton
                      icon={engineRunning ? "stop" : "play"}
                      label={engineRunning ? "停止引擎" : "启动引擎"}
                      variant={engineRunning ? "default" : "accent"}
                      onClick={() => {
                        setEngineRunning((v) => !v);
                        toast.info(engineRunning ? "Splash 已停止" : "Splash 已启动");
                      }}
                    />
                    <TrayActionButton
                      icon={trayCopied ? "check" : "copy"}
                      label={trayCopied ? "已复制" : "复制接口"}
                      active={trayCopied}
                      onClick={() => void handleCopyGateway()}
                    />
                    <TrayActionButton
                      icon="power"
                      label="退出面板"
                      variant="danger"
                      onClick={() => setTrayOpen(false)}
                    />
                  </TrayActionGrid>

                  <TrayTrendCard
                    compact
                    height={38}
                    icon="pulse"
                    title="解码速率"
                    badge={engineRunning ? "实时" : undefined}
                    live={engineRunning}
                    value={engineRunning ? currentModelObj.tps.toFixed(1) : "—"}
                    valueMuted={!engineRunning}
                    unit={engineRunning ? "tok/s" : undefined}
                    data={engineRunning ? DECODE_SPARK : [0, 0, 0, 0]}
                  />

                  <div className="grid grid-cols-2 gap-1.5">
                    <TrayMetricTile
                      compact
                      icon="bolt"
                      title="预填速率"
                      badge={engineRunning ? "实时" : undefined}
                      live={engineRunning}
                      value={engineRunning ? "3.0K" : "—"}
                      valueMuted={!engineRunning}
                      unit={engineRunning ? "tok/s" : undefined}
                      detail={engineRunning ? "待处理 26.8K" : undefined}
                      sparkline={{
                        data: engineRunning ? PREFILL_SPARK : [0, 0, 0, 0],
                        live: engineRunning,
                        height: 22,
                      }}
                    />
                    <TrayMetricTile
                      compact
                      icon="book"
                      title="上下文占用"
                      value={engineRunning ? "55.0K" : "0"}
                      detail="/ 131K"
                      ring={{ value: engineRunning ? 42 : 0, tone: "auto", label: engineRunning ? "42%" : "0%", muted: !engineRunning }}
                    />
                    <TrayMetricTile
                      compact
                      icon="chip"
                      title="内存占用"
                      value="48.0 GB"
                      detail="/ 128 GB"
                      ring={{ value: 38, tone: "auto", label: "38%" }}
                    />
                    <TrayMetricTile
                      compact
                      icon="spark"
                      title="KV 缓存"
                      value={engineRunning ? "50%" : "—"}
                      valueMuted={!engineRunning}
                      detail={engineRunning ? "引擎实时" : "无数据"}
                      ring={{ value: engineRunning ? 50 : 0, tone: "accent", label: engineRunning ? "50%" : "—", muted: !engineRunning }}
                    />
                  </div>

                  <TraySessionList
                    title="活跃会话"
                    countLabel={engineRunning ? `${ACTIVE_SESSION_ROWS.length} 个进行中` : undefined}
                    emptyLabel="引擎未运行"
                  >
                    {engineRunning
                      ? ACTIVE_SESSION_ROWS.map((row) => (
                          <TraySessionRow
                            key={row.id}
                            phase={row.phase === "prefill" ? "预填" : "解码"}
                            phaseTone={row.phase === "prefill" ? "info" : "good"}
                            model={row.title}
                            metaLeft={`已生成 ${row.doneTokens}`}
                            metaRight={`${row.tps >= 1000 ? `${(row.tps / 1000).toFixed(1)}K` : row.tps.toFixed(1)} tok/s`}
                          />
                        ))
                      : null}
                  </TraySessionList>
                </MenuBarPanel>
              </div>
            ) : null}
          </div>
        </div>

        {/* 真实 MIMI 主应用窗口（52px 极简顶栏 + 无全局左侧栏） */}
        <div className="flex min-h-0 flex-1 items-stretch justify-center p-3 sm:p-5">
          <div className="macos-window xray-target flex min-h-[630px] w-full flex-col rounded-[16px]">
            <XRayTag
              enabled={xray}
              label="MIMI Topbar + Segmented"
              docId="selection-controls"
              aiPrompt="真实 MIMI 52px 极简顶栏：左侧红黄绿圆点，右侧等宽实时 tok/s 读数 + 悬浮展开引擎状态按钮 + 3 项 Segmented（概览/对话/设置）。"
              onNavigate={onNavigate}
            />

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px]">
              {/* 真实 MIMI 52px 顶栏 */}
              <header className="flex h-[52px] shrink-0 items-center gap-3 border-b border-line bg-canvas px-4">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                  <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                  <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                </div>

                <div className="ml-auto flex shrink-0 items-center gap-3">
                  {/* 固定宽度的实时解码速度读数 + 悬浮展开状态按钮，全部严格 30px 等高 */}
                  <div className="flex h-[30px] items-center">
                    {engineRunning ? (
                      <>
                        <div className="flex h-[30px] w-[74px] items-center justify-end gap-1.5 font-mono text-[12.5px] font-semibold tabular-nums text-ink">
                          <span>{currentModelObj.tps.toFixed(1)}</span>
                          <span className="font-sans text-[10.5px] font-normal text-ink3">tok/s</span>
                        </div>
                        <span aria-hidden="true" className="mx-2 h-3.5 w-px bg-line-strong/60" />
                      </>
                    ) : null}

                    <button
                      type="button"
                      onMouseEnter={() => setStatusHover(true)}
                      onMouseLeave={() => setStatusHover(false)}
                      onClick={() => {
                        setEngineRunning((v) => !v);
                        toast.info(engineRunning ? "Splash 引擎已停止" : "Splash 引擎已启动");
                      }}
                      className={cx(
                        "inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-[11.5px] font-medium transition-colors",
                        engineRunning
                          ? "text-good hover:bg-bad/10 hover:text-bad"
                          : "text-ink3 hover:bg-good/10 hover:text-good",
                      )}
                      title={engineRunning ? "点击停止引擎" : "点击启动引擎"}
                    >
                      {statusHover ? (
                        <span className="whitespace-nowrap">
                          Splash · {engineRunning ? "停止" : "启动"}
                        </span>
                      ) : null}
                      <Icon name={engineRunning ? "stop" : "play"} size={13} weight="fill" />
                    </button>
                  </div>

                  {/* 核心 3 页签切换：概览 / 对话 / 设置 */}
                  <Segmented<StudioView>
                    size="sm"
                    value={view}
                    onChange={setView}
                    options={[
                      { value: "overview", label: "概览", icon: "overview" },
                      { value: "chat", label: "对话", icon: "chat" },
                      { value: "settings", label: "设置", icon: "settings" },
                    ]}
                  />
                </div>
              </header>

              {/* 主内容层 */}
              <div className="min-h-0 flex-1 bg-canvas">
                {view === "overview" ? (
                  <OverviewView
                    models={models}
                    activeModel={activeModel}
                    onSelectModel={handleSelectModel}
                    engineRunning={engineRunning}
                    onGoChat={() => setView("chat")}
                    xray={xray}
                    onNavigate={onNavigate}
                  />
                ) : view === "chat" ? (
                  <ChatView
                    sessions={sessions}
                    activeSessionId={activeSessionId}
                    onSelectSession={setActiveSessionId}
                    onNewSession={handleNewSession}
                    onDeleteSession={handleDeleteSession}
                    onUpdateMessages={handleUpdateMessages}
                    models={models}
                    activeModel={activeModel}
                    onSelectModel={handleSelectModel}
                    thinking={thinking}
                    onThinkingChange={setThinking}
                    onGoModels={() => setView("settings")}
                    xray={xray}
                    onNavigate={onNavigate}
                  />
                ) : (
                  <SettingsView
                    initialSection={initialView === "models" ? "models" : "general"}
                    models={models}
                    onModelsChange={setModels}
                    onLoadModel={(name) => {
                      const target = models.find((m) => m.name === name);
                      if (target) handleSelectModel(target);
                    }}
                    engineRunning={engineRunning}
                    onToggleEngine={() => setEngineRunning((v) => !v)}
                    thinking={thinking}
                    onThinkingChange={setThinking}
                    xray={xray}
                    onNavigate={onNavigate}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
