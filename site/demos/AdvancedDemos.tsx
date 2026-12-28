// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";

import {
  AnimatedNumber,
  AreaChart,
  AttachButton,
  AttachmentChip,
  BarChart,
  Button,
  ChatSessionGroup,
  ChatSessionItem,
  ChatSidebar,
  ChatSidebarFloatingTrigger,
  ChatSidebarLayout,
  Composer,
  ComposerAction,
  ComposerToggle,
  DonutChart,
  GlowFrame,
  HeatmapChart,
  Icon,
  Magnetic,
  MenuBarPanel,
  MiniRing,
  MorphPill,
  PermissionPicker,
  RadialGauge,
  ResourceMeter,
  Reveal,
  SendButton,
  Sparkline,
  SpotlightCard,
  StreamingText,
  ThinkingIndicator,
  Tooltip,
  TrayActionButton,
  TrayActionGrid,
  TrayHeader,
  TrayMetricTile,
  TraySessionList,
  TraySessionRow,
  TrayTrendCard,
  VoiceButton,
  getHighestSessionStatus,
  toast,
  type ChatSessionStatus,
  type ChatSidebarFilter,
  type PermissionOption,
  type VoiceButtonState,
} from "../../src";
import { ModelThinkingBar } from "../components/ModelThinkingBar";
import { INITIAL_MODELS, type ThinkingLevel } from "../components/modelData";

export function MotionPrimitivesDemo() {
  const [count, setCount] = useState(48.6);
  const [active, setActive] = useState(true);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="xs" variant="soft" onClick={() => setCount(Math.round((20 + Math.random() * 80) * 10) / 10)}>
          随机数字滚动
        </Button>
        <Button size="xs" variant="secondary" onClick={() => setActive((v) => !v)}>
          流光：{active ? "开" : "关"}
        </Button>
        <MorphPill stateKey={active ? "on" : "off"} tone={active ? "good" : "neutral"} icon="sparkles" label={active ? "物理引擎运行中" : "已休眠"} />
      </div>
      <GlowFrame active={active} radius={16} innerClassName="rounded-[15px] bg-surface p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Reveal direction="up">
            <SpotlightCard className="p-4">
              <div className="text-[11.5px] text-ink3">AnimatedNumber</div>
              <div className="mt-1 font-mono text-[28px] font-bold text-ink">
                <AnimatedNumber value={count} decimals={1} />
                <span className="ml-1 text-[13px] font-normal text-ink3">tok/s</span>
              </div>
              <div className="mt-3">
                <Magnetic>
                  <Button size="xs" variant="primary">磁性吸附按钮</Button>
                </Magnetic>
              </div>
            </SpotlightCard>
          </Reveal>
          <div className="flex flex-col justify-center rounded-[12px] border border-line bg-well/55 p-4 text-[13px] leading-relaxed text-ink">
            <div className="mb-1.5 font-mono text-[10.5px] text-ink3">StreamingText</div>
            <StreamingText text="物理弹簧曲线让每个微交互都拥有真实重量感与克制阻尼。" active speedMs={36} />
          </div>
        </div>
      </GlowFrame>
    </div>
  );
}

type DemoPermission = "plan" | "ask" | "auto" | "full";

const DEMO_PERMISSION_OPTIONS: Array<PermissionOption<DemoPermission>> = [
  {
    value: "plan",
    label: "只读规划",
    description: "仅读取与分析，不修改文件或执行命令",
    icon: "eye",
    tone: "info",
    badge: "只读",
  },
  {
    value: "ask",
    label: "默认确认",
    description: "写入文件或运行命令前弹窗确认",
    icon: "shield",
    tone: "neutral",
    badge: "默认",
  },
  {
    value: "auto",
    label: "自动编辑",
    description: "自动写入工作区文件，危险命令仍需确认",
    icon: "bolt",
    tone: "accent",
  },
  {
    value: "full",
    label: "完全放行",
    description: "跳过确认直接执行所有操作",
    icon: "warning",
    tone: "warn",
    badge: "高危",
  },
];

export function ComposerDemo() {
  const [model, setModel] = useState(INITIAL_MODELS[0].id);
  const [reason, setReason] = useState<ThinkingLevel>("high");
  const [permission, setPermission] = useState<DemoPermission>("ask");
  const [wsOpen, setWsOpen] = useState(false);
  const [web, setWeb] = useState(true);
  const [voice, setVoice] = useState<VoiceButtonState>("idle");
  const [glow, setGlow] = useState<"always" | "active" | "streaming" | "off">("streaming");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        {(["always", "active", "streaming", "off"] as const).map((g) => (
          <Button key={g} size="xs" variant={glow === g ? "soft" : "ghost"} onClick={() => setGlow(g)}>
            {g}
          </Button>
        ))}
      </div>
      <Composer
        glow={glow}
        streaming={glow === "streaming"}
        attachments={<AttachmentChip name="llms-full.txt" kind="code" onRemove={() => {}} />}
        left={
          <>
            <AttachButton onClick={() => {}} />
            <PermissionPicker
              value={permission}
              options={DEMO_PERMISSION_OPTIONS}
              onChange={setPermission}
              title="会话权限级别"
            />
            <ComposerAction
              icon="folder"
              label="test"
              chevron
              open={wsOpen}
              active
              onClick={() => setWsOpen((v) => !v)}
            />
            <ComposerToggle icon="globe" label="检索" active={web} onChange={setWeb} />
            <VoiceButton state={voice} onClick={() => setVoice((s) => (s === "idle" ? "listening" : "idle"))} />
          </>
        }
        right={
          <>
            <ModelThinkingBar
              models={INITIAL_MODELS}
              selectedModel={model}
              onSelectModel={(m) => setModel(m.id)}
              thinking={reason}
              onThinkingChange={setReason}
            />
            <SendButton state={glow === "streaming" ? "streaming" : "ready"} onClick={() => {}} />
          </>
        }
      >
        <textarea rows={2} placeholder="试试点击右下角模型选择器与 5 档思考强度（关闭/低/中/高/极高）…" className="w-full resize-none bg-transparent text-[13px] text-ink placeholder:text-ink3 focus:outline-none" />
      </Composer>
    </div>
  );
}

interface DemoChatSession {
  id: string;
  title: string;
  workspace: string;
  group: "今天" | "本周";
  updatedAt: string;
  pinned?: boolean;
  status: ChatSessionStatus;
}

const DEMO_CHAT_SESSIONS: DemoChatSession[] = [
  { id: "d1", title: "重构权限选择器键盘导航", workspace: "midou-ui", group: "今天", updatedAt: "刚刚", pinned: true, status: "running" },
  { id: "d2", title: "确认网关超时重试策略", workspace: "mimi-engine", group: "今天", updatedAt: "2m", status: "needsApproval" },
  { id: "d3", title: "ChatSidebar 交互规范评审", workspace: "midou-ui", group: "今天", updatedAt: "14m", status: "unread" },
  { id: "d4", title: "KV 前缀缓存命中率异常排查", workspace: "mimi-engine", group: "本周", updatedAt: "昨天", status: "error" },
  { id: "d5", title: "梳理 v0.4.3 发版说明", workspace: "midou-ui", group: "本周", updatedAt: "周三", status: "idle" },
];

export function ChatSidebarDemo() {
  const [open, setOpen] = useState(true);
  const [groupMode, setGroupMode] = useState<"time" | "workspace">("workspace");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ChatSidebarFilter>("all");
  const [sessions, setSessions] = useState<DemoChatSession[]>(DEMO_CHAT_SESSIONS);
  const [activeId, setActiveId] = useState<string>("d1");

  const statusSummary = {
    needsApproval: sessions.filter((s) => s.status === "needsApproval").length,
    running: sessions.filter((s) => s.status === "running").length,
    unread: sessions.filter((s) => s.status === "unread").length,
    error: sessions.filter((s) => s.status === "error").length,
  };

  const filterCounts: Partial<Record<ChatSidebarFilter, number>> = {
    all: sessions.length,
    needsApproval: statusSummary.needsApproval,
    running: statusSummary.running,
    pinned: sessions.filter((s) => s.pinned).length,
  };

  const visible = sessions.filter((s) => {
    if (filter === "pinned" && !s.pinned) return false;
    if (filter === "running" && s.status !== "running") return false;
    if (filter === "needsApproval" && s.status !== "needsApproval") return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return s.title.toLowerCase().includes(q) || s.workspace.toLowerCase().includes(q);
  });

  const activeSession = sessions.find((s) => s.id === activeId) ?? sessions[0];

  const handleNew = (workspace = "midou-ui") => {
    const id = `d-${Date.now()}`;
    const created: DemoChatSession = {
      id,
      title: `新会话 ${sessions.length + 1}`,
      workspace,
      group: "今天",
      updatedAt: "刚刚",
      status: "idle",
    };
    setSessions((prev) => [created, ...prev]);
    setActiveId(id);
    setOpen(true);
  };

  const handleSelect = (id: string) => {
    setActiveId(id);
    setSessions((prev) =>
      prev.map((s) => (s.id === id && s.status === "unread" ? { ...s, status: "idle" } : s)),
    );
  };

  const handleRename = (id: string, nextTitle: string) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, title: nextTitle } : s)));
  };

  const handleTogglePin = (id: string) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s)));
  };

  const handleDelete = (id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (id === activeId && next[0]) setActiveId(next[0].id);
      return next;
    });
    toast.info("已删除会话");
  };

  const renderItem = (s: DemoChatSession) => (
    <ChatSessionItem
      key={s.id}
      id={s.id}
      title={s.title}
      active={s.id === activeId}
      pinned={s.pinned}
      status={s.status}
      meta={s.updatedAt}
      onSelect={() => handleSelect(s.id)}
      onRename={(next) => handleRename(s.id, next)}
      onTogglePin={() => handleTogglePin(s.id)}
      onDelete={() => handleDelete(s.id)}
    />
  );

  const workspaces = Array.from(new Set(visible.map((s) => s.workspace)));
  const pinnedRows = visible.filter((s) => s.pinned);
  const unpinnedRows = visible.filter((s) => !s.pinned);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-ink3">
        <span>提示：可收起查看横向悬浮双键上的聚合徽点；拖拽右缘调整 220–340px 宽度；双击或右键会话项体验原地重命名与二次确认删除。</span>
      </div>
      <div className="h-[390px] overflow-hidden rounded-[14px] border border-line bg-canvas">
        <ChatSidebarLayout
          open={open}
          onOpenChange={setOpen}
          floatingTrigger={
            <ChatSidebarFloatingTrigger
              onOpen={() => setOpen(true)}
              onNewChat={() => handleNew()}
              statusSummary={statusSummary}
              openShortcut="⌘B"
              newChatShortcut="⌘N"
            />
          }
          sidebar={
            <ChatSidebar
              onClose={() => setOpen(false)}
              onNewChat={() => handleNew()}
              closeShortcut="⌘B"
              newChatShortcut="⌘N"
              headerActions={
                <Tooltip
                  content={groupMode === "workspace" ? "切换为按时间分组" : "切换为按工作区分组"}
                  side="left"
                >
                  <button
                    type="button"
                    aria-label="切换分组方式"
                    onClick={() => setGroupMode((m) => (m === "workspace" ? "time" : "workspace"))}
                    className="inline-flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[8px] text-ink2 transition-colors hover:bg-[color-mix(in_oklab,var(--ink)_5.5%,transparent)] hover:text-ink"
                  >
                    <Icon name={groupMode === "workspace" ? "clock" : "folder"} size={15} weight="regular" />
                  </button>
                </Tooltip>
              }
              searchValue={query}
              onSearchChange={setQuery}
              filter={filter}
              onFilterChange={setFilter}
              filterCounts={filterCounts}
              empty={
                visible.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 py-10 text-center text-[12px] text-ink3">
                    <span>无匹配会话</span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setFilter("all");
                      }}
                      className="cursor-pointer rounded-full bg-well px-2.5 py-1 text-[11px] font-medium text-ink2 hover:text-ink"
                    >
                      清除条件
                    </button>
                  </div>
                ) : undefined
              }
            >
              {groupMode === "workspace" ? (
                <>
                  {pinnedRows.length > 0 ? (
                    <ChatSessionGroup id="demo-pinned" title="已置顶" variant="section">
                      {pinnedRows.map(renderItem)}
                    </ChatSessionGroup>
                  ) : null}
                  {workspaces.map((ws) => {
                    const rows = unpinnedRows.filter((s) => s.workspace === ws);
                    if (rows.length === 0) return null;
                    return (
                      <ChatSessionGroup
                        key={ws}
                        id={`demo-ws-${ws}`}
                        title={ws}
                        variant="workspace"
                        collapsedStatus={getHighestSessionStatus(rows.map((r) => r.status))}
                        collapsedCount={rows.length}
                        onNewInGroup={() => handleNew(ws)}
                      >
                        {rows.map(renderItem)}
                      </ChatSessionGroup>
                    );
                  })}
                </>
              ) : (
                <>
                  {pinnedRows.length > 0 ? (
                    <ChatSessionGroup id="demo-pinned-t" title="已置顶" variant="section">
                      {pinnedRows.map(renderItem)}
                    </ChatSessionGroup>
                  ) : null}
                  {(["今天", "本周"] as const).map((grp) => {
                    const rows = unpinnedRows.filter((s) => s.group === grp);
                    if (rows.length === 0) return null;
                    return (
                      <ChatSessionGroup
                        key={grp}
                        id={`demo-t-${grp}`}
                        title={grp}
                        variant="section"
                        collapsedStatus={getHighestSessionStatus(rows.map((r) => r.status))}
                      >
                        {rows.map(renderItem)}
                      </ChatSessionGroup>
                    );
                  })}
                </>
              )}
            </ChatSidebar>
          }
        >
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="text-[13.5px] font-semibold text-ink">
              {activeSession?.title ?? "未选择会话"}
            </div>
            <div className="mt-1.5 text-[12px] text-ink3">
              {activeSession
                ? `工作区：${activeSession.workspace} · 状态：${activeSession.status}`
                : "点击左上角按钮展开会话栏"}
            </div>
          </div>
        </ChatSidebarLayout>
      </div>
    </div>
  );
}

export function AiIndicatorsDemo() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-6">
        <ThinkingIndicator variant="orbital" label="orbital 思考中" />
        <ThinkingIndicator variant="wave" label="wave 思考中" />
        <ThinkingIndicator variant="shimmer" label="shimmer 思考中" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ResourceMeter
          label="统一内存分布 (64 GB)"
          total={64}
          unit="GB"
          segments={[
            { key: "weights", label: "模型权重", value: 22, color: "var(--accent-fill)" },
            { key: "kv", label: "KV Cache", value: 11, color: "var(--info)" },
            { key: "system", label: "系统", value: 8, color: "var(--warn)" },
          ]}
        />
        <div className="flex items-center justify-between rounded-[12px] border border-line bg-well/55 p-3.5">
          <span className="text-[12.5px] font-medium text-ink2">Sparkline</span>
          <Sparkline data={[18, 24, 21, 36, 44, 39, 52, 48]} width={140} height={36} />
        </div>
      </div>
    </div>
  );
}

export function ChartsDemo() {
  const heat = Array.from({ length: 49 }, (_, i) => ({
    label: `D${i + 1}`,
    value: Math.round(((i * 7) % 12) + Math.sin(i * 0.6) * 8 + 8),
  }));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-[13px] border border-line bg-well/35 p-3.5">
          <AreaChart
            labels={["00:00", "06:00", "12:00", "18:00", "22:00"]}
            series={[{ key: "tps", label: "tok/s", data: [38, 64, 152, 204, 136] }]}
            height={170}
          />
        </div>
        <div className="rounded-[13px] border border-line bg-well/35 p-3.5">
          <BarChart
            labels={["Qwen3", "DeepSeek", "Llama", "Gemma"]}
            series={[
              { key: "p", label: "Prompt", data: [120, 88, 152, 68] },
              { key: "o", label: "Output", data: [64, 78, 42, 54], color: "var(--info)" },
            ]}
            height={170}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-around gap-5 rounded-[13px] border border-line bg-well/35 p-4">
        <DonutChart
          size={128}
          thickness={14}
          centerValue="64"
          centerLabel="GB"
          data={[
            { key: "w", label: "权重", value: 22 },
            { key: "k", label: "KV", value: 9 },
            { key: "f", label: "可用", value: 33 },
          ]}
        />
        <RadialGauge value={72} label="GPU" size={102} arc="semi" />
        <MiniRing value={64} size={46} />
        <HeatmapChart data={heat} rows={7} cellSize={12} gap={3} showLegend={false} />
      </div>
    </div>
  );
}

export function MenubarDemo() {
  return (
    <div className="desktop-stage flex justify-center p-5">
      <MenuBarPanel width={356} caret glow>
        <TrayHeader title="MIMI Engine" status="运行中" statusTone="good" subtitle="Qwen3-32B · Q4_K_M" />
        <TrayActionGrid cols={3}>
          <TrayActionButton icon="chat" label="新对话" variant="accent" />
          <TrayActionButton icon="refresh" label="重启" />
          <TrayActionButton icon="settings" label="设置" />
        </TrayActionGrid>
        <TrayTrendCard icon="bolt" title="解码速率" value={48.6} unit="tok/s" data={[22, 36, 30, 44, 52, 48.6]} />
        <div className="grid grid-cols-2 gap-2">
          <TrayMetricTile compact icon="chip" title="显存" value="22.4" unit="GB" ring={{ value: 62 }} />
          <TrayMetricTile compact icon="thermometer" title="温度" value="58" unit="°C" ring={{ value: 58 }} />
        </div>
        <TraySessionList countLabel="1 个活跃">
          <TraySessionRow phase="解码中" phaseTone="info" model="Qwen3-32B" metaLeft="48 t/s" metaRight="2.1K tok" />
        </TraySessionList>
      </MenuBarPanel>
    </div>
  );
}
