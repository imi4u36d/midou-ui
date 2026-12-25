// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
  AttachButton,
  AttachmentChip,
  Button,
  Collapsible,
  Composer,
  ComposerToggle,
  Drawer,
  Icon,
  IconButton,
  PermissionPicker,
  ResourceMeter,
  SearchInput,
  SendButton,
  Slider,
  StreamingText,
  ThinkingIndicator,
  Tooltip,
  cx,
  springs,
  toast,
  type PermissionOption,
} from "../../src";
import type { RoutePage } from "../router";
import { ModelThinkingBar } from "./ModelThinkingBar";
import type { ChatMessage, ChatSession, LocalModelItem, ThinkingLevel } from "./studioData";
import { XRayTag } from "./XRayTag";

type SessionPermission = "plan" | "ask" | "auto" | "full";

const SESSION_PERMISSION_OPTIONS: Array<PermissionOption<SessionPermission>> = [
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

function generateReply(
  prompt: string,
  thinking: ThinkingLevel,
  voiceMode: boolean,
): { thought: string | undefined; reply: string } {
  const voiceNote = voiceMode ? "（已启用语音消息回复标记）" : "";
  if (thinking === "off") {
    return {
      thought: undefined,
      reply: `直接作答${voiceNote}：收到「${prompt}」。当前思考强度为「关闭」，已跳过推理链以获得最低首字延迟。`,
    };
  }
  const levelLabel =
    thinking === "low" ? "低" : thinking === "high" ? "高" : thinking === "xhigh" ? "极高" : "中";
  return {
    thought: `思考强度：${levelLabel}。\n1. 解析用户指令「${prompt.slice(0, 32)}」；\n2. 对齐真实 MIMI App 的界面与交互契约（Composer.left 放附件/语音，Composer.right 放 ModelTrigger + ReasoningPicker + SendButton）；\n3. 组织精炼可执行的回应。`,
    reply: `已完成「${levelLabel}」档位思考${voiceNote}。\n\n• 你可以点击输入框右下角的模型触发器，搜索并跨 Splash / oMLX / MTPLX 切换模型；\n• 点击右侧 5 档推理强度（关闭 / 低 / 中 / 高 / 极高），体验星芒思考图标与右对齐 Popover；\n• 点击左上角悬浮工具条的历史按钮，体验平滑「推开」对话区域的 ChatHistoryPanel！`,
  };
}

export function ChatView({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onUpdateMessages,
  models,
  activeModel,
  onSelectModel,
  thinking,
  onThinkingChange,
  onGoModels,
  xray,
  onNavigate,
}: {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onUpdateMessages: (sessionId: string, updater: (prev: ChatMessage[]) => ChatMessage[]) => void;
  models: LocalModelItem[];
  activeModel: string;
  onSelectModel: (model: LocalModelItem) => void;
  thinking: ThinkingLevel;
  onThinkingChange: (level: ThinkingLevel) => void;
  onGoModels: () => void;
  xray: boolean;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const session = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState("");
  const [input, setInput] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [permission, setPermission] = useState<SessionPermission>("ask");
  const [attachments, setAttachments] = useState<Array<{ id: string; name: string; kind: "file" | "code" }>>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [busyThinking, setBusyThinking] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [openThoughtIds, setOpenThoughtIds] = useState<Record<string, boolean>>({ m2: true });
  const [temperature, setTemperature] = useState(0.7);
  const [topP, setTopP] = useState(0.9);
  const [maxTokens, setMaxTokens] = useState(4096);

  const timersRef = useRef<number[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [session.messages.length, busyThinking]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const filteredSessions = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => s.title.toLowerCase().includes(q) || s.model.toLowerCase().includes(q));
  }, [sessions, historyQuery]);

  const isBusy = busyThinking || Boolean(streamingMsgId);

  const handleStop = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setBusyThinking(false);
    if (streamingMsgId) {
      onUpdateMessages(session.id, (prev) =>
        prev.map((m) => (m.id === streamingMsgId ? { ...m, streaming: false } : m)),
      );
      setStreamingMsgId(null);
    }
    toast.info("已停止生成");
  };

  const handleSend = (preset?: string) => {
    if (isBusy) {
      handleStop();
      return;
    }
    const text = (preset ?? input).trim();
    if (!text) return;

    onUpdateMessages(session.id, (prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: "user",
        content: text,
        attachments: attachments.map((a) => a.name),
      },
    ]);
    setInput("");
    setAttachments([]);

    const { thought, reply } = generateReply(text, thinking, voiceMode);
    if (!thought) {
      const assistantId = `a-${Date.now()}`;
      setStreamingMsgId(assistantId);
      onUpdateMessages(session.id, (prev) => [
        ...prev,
        { id: assistantId, role: "assistant", model: activeModel, tokensPerSec: 96.4, content: reply, streaming: true },
      ]);
      const t = window.setTimeout(() => {
        onUpdateMessages(session.id, (prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, streaming: false } : m)),
        );
        setStreamingMsgId(null);
      }, 2100);
      timersRef.current.push(t);
      return;
    }

    setBusyThinking(true);
    const t1 = window.setTimeout(() => {
      const assistantId = `a-${Date.now()}`;
      setBusyThinking(false);
      setStreamingMsgId(assistantId);
      setOpenThoughtIds((prev) => ({ ...prev, [assistantId]: true }));
      onUpdateMessages(session.id, (prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          model: activeModel,
          tokensPerSec: 91.2 + Number((Math.random() * 6).toFixed(1)),
          thought,
          content: reply,
          streaming: true,
        },
      ]);
      const t2 = window.setTimeout(() => {
        onUpdateMessages(session.id, (prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, streaming: false } : m)),
        );
        setStreamingMsgId(null);
      }, 2500);
      timersRef.current.push(t2);
    }, 850);
    timersRef.current.push(t1);
  };

  return (
    <div className="relative flex h-full min-h-[560px] overflow-hidden">
      {/* 真实 MIMI ChatHistoryPanel：贴左缘滑入并推开对话区，而非盖住 */}
      <AnimatePresence initial={false}>
        {historyOpen ? (
          <motion.aside
            key="history"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 256, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={springs.gentle}
            className="shrink-0 overflow-hidden border-r border-line bg-well/45"
          >
            <div className="flex h-full w-[256px] flex-col p-3">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-ink">对话历史</span>
                <IconButton
                  icon="close"
                  label="收起历史"
                  size="iconXs"
                  onClick={() => setHistoryOpen(false)}
                />
              </div>
              <SearchInput
                size="sm"
                value={historyQuery}
                onChange={setHistoryQuery}
                placeholder="搜索会话…"
                containerClassName="mb-3"
              />
              <div className="code-scroll flex-1 space-y-3 overflow-y-auto pr-0.5">
                {(["今天", "本周"] as const).map((group) => {
                  const groupRows = filteredSessions.filter((s) => s.group === group);
                  if (!groupRows.length) return null;
                  return (
                    <div key={group} className="space-y-1">
                      <div className="px-2 text-[10.5px] font-medium text-ink3">{group}</div>
                      {groupRows.map((s) => {
                        const active = s.id === session.id;
                        return (
                          <div
                            key={s.id}
                            className={cx(
                              "group flex items-center justify-between gap-1 rounded-[9px] px-2.5 py-2 transition-colors",
                              active ? "bg-surface shadow-[var(--shadow-control)]" : "hover:bg-surface/60",
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => onSelectSession(s.id)}
                              className="min-w-0 flex-1 cursor-pointer text-left"
                            >
                              <div className={cx("flex items-center gap-1 truncate text-[12.5px]", active ? "font-semibold text-ink" : "text-ink2")}>
                                {s.pinned ? <Icon name="pin" size={11} className="shrink-0 text-accent" /> : null}
                                <span className="truncate">{s.title}</span>
                              </div>
                              <div className="mt-0.5 truncate font-mono text-[10px] text-ink3">
                                {s.updatedAt}
                              </div>
                            </button>
                            {sessions.length > 1 ? (
                              <button
                                type="button"
                                aria-label="删除会话"
                                onClick={() => onDeleteSession(s.id)}
                                className="hidden h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink3 hover:bg-well hover:text-bad group-hover:flex"
                              >
                                <Icon name="trash" size={12} />
                              </button>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>

      {/* 主对话列 */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* 真实 MIMI 左上角竖排悬浮工具组 */}
        <div className="absolute left-3.5 top-3.5 z-20 flex flex-col gap-1 rounded-[12px] border border-line bg-well/85 p-1 shadow-[var(--shadow-control)] backdrop-blur-md">
          <Tooltip content={historyOpen ? "收起历史" : "对话历史"} side="right">
            <IconButton
              icon="sidebar"
              label="切换对话历史"
              size="iconSm"
              variant={historyOpen ? "soft" : "ghost"}
              onClick={() => setHistoryOpen((v) => !v)}
            />
          </Tooltip>
          <Tooltip content="新对话" side="right">
            <IconButton
              icon="compose"
              label="新对话"
              size="iconSm"
              variant="ghost"
              onClick={onNewSession}
            />
          </Tooltip>
        </div>

        {/* 消息滚动区（居中舒适阅读宽） */}
        <div className="code-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-14">
          <div className="mx-auto max-w-[760px] space-y-5">
            {session.messages.map((msg) => (
              <div
                key={msg.id}
                className={msg.role === "user" ? "flex justify-end" : "flex flex-col items-start gap-2"}
              >
                {msg.role === "user" ? (
                  <div className="max-w-[82%] space-y-2 rounded-[16px] rounded-tr-[5px] border border-line bg-well px-4 py-2.5 text-[13.5px] leading-relaxed text-ink">
                    {msg.attachments?.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.attachments.map((name) => (
                          <span
                            key={name}
                            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] text-ink2"
                          >
                            <Icon name="paperclip" size={11} />
                            {name}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <div>{msg.content}</div>
                  </div>
                ) : (
                  <div className="xray-target w-full max-w-[94%] space-y-2.5">
                    <XRayTag
                      enabled={xray}
                      label="Collapsible + StreamingText"
                      docId="motion-primitives"
                      aiPrompt="使用 midou-ui 的 Collapsible 展示可折叠 AI 思考过程，用 StreamingText 实现流式逐字输出效果。"
                      onNavigate={onNavigate}
                    />
                    <div className="flex items-center gap-2 text-[11.5px] text-ink3">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-soft text-accent">
                        <Icon name="sparkles" size={11} weight="fill" />
                      </span>
                      <span className="font-semibold text-ink2">{msg.model ?? activeModel}</span>
                      {msg.tokensPerSec ? (
                        <span className="font-mono text-[10.5px]">{msg.tokensPerSec.toFixed(1)} tok/s</span>
                      ) : null}
                    </div>

                    {msg.thought ? (
                      <div className="overflow-hidden rounded-[12px] border border-line bg-well/55">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenThoughtIds((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                          }
                          className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-[11.5px] font-medium text-ink2 hover:text-ink"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Icon name="brain" size={13} className="text-accent" />
                            思考过程
                          </span>
                          <Icon
                            name="chevronDown"
                            size={12}
                            className={cx("transition-transform", openThoughtIds[msg.id] && "rotate-180")}
                          />
                        </button>
                        <Collapsible open={Boolean(openThoughtIds[msg.id])}>
                          <div className="border-t border-line/70 px-3 py-2.5 whitespace-pre-wrap text-[12px] leading-relaxed text-ink3">
                            {msg.thought}
                          </div>
                        </Collapsible>
                      </div>
                    ) : null}

                    <div className="text-[13.5px] leading-[1.72] text-ink whitespace-pre-wrap">
                      {msg.streaming ? (
                        <StreamingText text={msg.content} active speedMs={22} />
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {busyThinking ? (
              <div className="inline-flex rounded-[12px] border border-line bg-surface px-3.5 py-2.5">
                <ThinkingIndicator variant="orbital" label={`${activeModel} 正在思考…`} />
              </div>
            ) : null}

            <div ref={scrollEndRef} />
          </div>
        </div>

        {/* 底部真实 MIMI Composer（left: + / 语音; right: ModelTrigger + 5 档 ReasoningPicker + SendButton） */}
        <div className="px-4 pb-5 pt-2 sm:px-8">
          <div className="xray-target relative mx-auto max-w-[760px] space-y-2">
            <XRayTag
              enabled={xray}
              label="Composer + ModelTrigger + ReasoningPicker"
              docId="composer"
              aiPrompt="真实 MIMI 风格 Composer：left 放 AttachButton + ComposerToggle(语音)，right 放 ModelTrigger(引擎分组 SwitcherList) + 5 档 ReasoningPicker + SendButton。"
              onNavigate={onNavigate}
            />

            <Collapsible open={voiceMode}>
              <div className="flex items-center gap-2 rounded-[10px] border border-accent-line/45 bg-accent-soft px-3 py-1.5 text-[11.5px] text-ink">
                <Icon name="speaker" size={12.5} className="shrink-0 text-accent" />
                <span className="min-w-0 flex-1 truncate">已开启语音消息模式，回复将同步生成朗读标记</span>
                <button
                  type="button"
                  onClick={() => setVoiceMode(false)}
                  className="shrink-0 cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium text-ink2 hover:bg-surface"
                >
                  关闭
                </button>
              </div>
            </Collapsible>

            <Composer
              glow="streaming"
              streaming={Boolean(streamingMsgId)}
              attachments={
                attachments.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {attachments.map((att) => (
                      <AttachmentChip
                        key={att.id}
                        name={att.name}
                        kind={att.kind}
                        onRemove={() => setAttachments((prev) => prev.filter((x) => x.id !== att.id))}
                      />
                    ))}
                  </div>
                ) : undefined
              }
              left={
                <>
                  <AttachButton
                    size="md"
                    icon="plus"
                    count={attachments.length}
                    onClick={() => {
                      const samples = [
                        { name: "gateway-retry.ts", kind: "code" as const },
                        { name: "overview-spec.md", kind: "file" as const },
                        { name: "theme-tokens.css", kind: "code" as const },
                      ];
                      const pick = samples[attachments.length % samples.length];
                      setAttachments((prev) => [...prev, { id: `${Date.now()}`, ...pick }]);
                    }}
                  />
                  <PermissionPicker
                    value={permission}
                    options={SESSION_PERMISSION_OPTIONS}
                    title="会话权限级别"
                    onChange={(next) => {
                      setPermission(next);
                      const label = SESSION_PERMISSION_OPTIONS.find((o) => o.value === next)?.label;
                      if (typeof label === "string") {
                        toast.info(`已切换会话权限：${label}`);
                      }
                    }}
                  />
                  <ComposerToggle
                    icon="speaker"
                    label="语音"
                    active={voiceMode}
                    onChange={setVoiceMode}
                  />
                </>
              }
              right={
                <>
                  <ModelThinkingBar
                    models={models}
                    selectedModel={activeModel}
                    onSelectModel={onSelectModel}
                    thinking={thinking}
                    onThinkingChange={onThinkingChange}
                    onOpenParams={() => setDrawerOpen(true)}
                    onGoModels={onGoModels}
                  />
                  <SendButton
                    state={isBusy ? "streaming" : input.trim() ? "ready" : "idle"}
                    onClick={() => handleSend()}
                  />
                </>
              }
            >
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={`向 ${activeModel} 发送消息…（Enter 发送，Shift+Enter 换行）`}
                className="w-full resize-none bg-transparent text-[13.5px] leading-relaxed text-ink placeholder:text-ink3 focus:outline-none"
              />
            </Composer>
          </div>
        </div>
      </div>

      {/* 生成参数抽屉（由模型选择器弹窗右上角滑块按钮唤起） */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="生成参数"
        description={`${activeModel} · 实时采样控制`}
        side="right"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setTemperature(0.7);
                setTopP(0.9);
                setMaxTokens(4096);
              }}
            >
              恢复默认
            </Button>
            <Button size="sm" variant="primary" onClick={() => setDrawerOpen(false)}>
              完成
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          <ResourceMeter
            label="上下文窗口占用 (131K)"
            total={131}
            unit="K"
            segments={[
              { key: "sys", label: "系统提示", value: 4.2, color: "var(--accent-fill)" },
              { key: "hist", label: "历史对话", value: 42.6, color: "var(--info)" },
              { key: "att", label: "附件索引", value: 8.2, color: "var(--warn)" },
            ]}
          />
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex justify-between text-[12.5px]">
                <span className="font-medium text-ink">Temperature</span>
                <span className="font-mono text-accent">{temperature.toFixed(2)}</span>
              </div>
              <Slider value={temperature} min={0} max={2} step={0.05} onChange={setTemperature} showValue />
            </div>
            <div>
              <div className="mb-1.5 flex justify-between text-[12.5px]">
                <span className="font-medium text-ink">Top-P</span>
                <span className="font-mono text-accent">{topP.toFixed(2)}</span>
              </div>
              <Slider value={topP} min={0.1} max={1} step={0.05} onChange={setTopP} showValue />
            </div>
            <div>
              <div className="mb-1.5 flex justify-between text-[12.5px]">
                <span className="font-medium text-ink">最大输出 Tokens</span>
                <span className="font-mono text-accent">{maxTokens}</span>
              </div>
              <Slider value={maxTokens} min={512} max={16384} step={512} onChange={setMaxTokens} showValue />
            </div>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
