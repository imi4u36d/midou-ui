// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";

import {
  AccentPicker,
  Button,
  Callout,
  Card,
  CopyButton,
  Input,
  Kbd,
  Pill,
  Row,
  SearchInput,
  Select,
  SettingsGroup,
  SidebarNav,
  Slider,
  Switch,
  Tag,
  cx,
  toast,
  useTheme,
  type IconWeight,
  type SidebarNavGroup,
  type ThemeMode,
} from "../../src";
import type { RoutePage } from "../router";
import { ModelsView } from "./ModelsView";
import {
  INITIAL_LOGS,
  MIMI_ENGINES,
  MIMI_THINKING_LEVELS,
  type LocalModelItem,
  type ThinkingLevel,
} from "./studioData";
import { XRayTag } from "./XRayTag";

type SettingsSection = "engines" | "models" | "logs" | "general" | "interface" | "chat";

export function SettingsView({
  initialSection = "general",
  models,
  onModelsChange,
  onLoadModel,
  engineRunning,
  onToggleEngine,
  thinking,
  onThinkingChange,
  xray,
  onNavigate,
}: {
  initialSection?: SettingsSection;
  models: LocalModelItem[];
  onModelsChange: (updater: (prev: LocalModelItem[]) => LocalModelItem[]) => void;
  onLoadModel: (name: string) => void;
  engineRunning: boolean;
  onToggleEngine: () => void;
  thinking: ThinkingLevel;
  onThinkingChange: (level: ThinkingLevel) => void;
  xray: boolean;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const { mode, setMode, reducedMotion, setReducedMotion, iconWeight, setIconWeight, accent } = useTheme();
  const [section, setSection] = useState<SettingsSection>(initialSection);
  const [defaultEngine, setDefaultEngine] = useState<string>("splash");
  const [logQuery, setLogQuery] = useState("");
  const [gatewayPort, setGatewayPort] = useState("9000");
  const [openaiCompat, setOpenaiCompat] = useState(true);
  const [claudeCompat, setClaudeCompat] = useState(true);
  const [ctxLen, setCtxLen] = useState(128);
  const [flashAttn, setFlashAttn] = useState(true);

  const navGroups: SidebarNavGroup[] = [
    {
      key: "workspace",
      title: "工作区",
      items: [
        { key: "engines", label: "引擎", icon: "engines" },
        { key: "models", label: "模型", icon: "models", badge: models.filter((m) => m.status !== "available").length },
        { key: "logs", label: "日志", icon: "logs" },
      ],
    },
    {
      key: "preferences",
      title: "偏好设置",
      items: [
        { key: "general", label: "通用", icon: "sliders" },
        { key: "interface", label: "接口", icon: "link" },
        { key: "chat", label: "对话", icon: "chat" },
      ],
    },
  ];

  const filteredLogs = useMemo(() => {
    const q = logQuery.trim().toLowerCase();
    if (!q) return INITIAL_LOGS;
    return INITIAL_LOGS.filter(
      (l) =>
        l.message.toLowerCase().includes(q) ||
        l.source.toLowerCase().includes(q) ||
        l.level.toLowerCase().includes(q),
    );
  }, [logQuery]);

  return (
    <div className="xray-target flex h-full min-h-[560px] overflow-hidden">
      <XRayTag
        enabled={xray}
        inside
        label="SidebarNav + SettingsGroup + Row"
        docId="card-system"
        aiPrompt="真实 MIMI 设置页：内部左侧使用 SidebarNav 分「工作区 / 偏好设置」，右侧渲染 SettingsGroup + Row 与嵌入式模型/引擎/日志页。"
        onNavigate={onNavigate}
      />

      {/* 内部左侧 SidebarNav（1:1 复刻真实 MIMI Settings.tsx） */}
      <aside className="hidden w-[212px] shrink-0 border-r border-line bg-well/40 p-3 sm:block">
        <SidebarNav
          groups={navGroups}
          value={section}
          onChange={(k) => setSection(k as SettingsSection)}
        />
      </aside>

      {/* 右侧内容区 */}
      <div className="code-scroll min-w-0 flex-1 overflow-y-auto">
        {section === "models" ? (
          <ModelsView
            models={models}
            onModelsChange={onModelsChange}
            onLoadModel={onLoadModel}
            xray={xray}
            onNavigate={onNavigate}
          />
        ) : (
          <div className="mx-auto max-w-[760px] space-y-5 p-5 sm:p-6">
            {section === "engines" ? (
              <>
                <div>
                  <h2 className="text-[18px] font-bold text-ink">推理引擎</h2>
                  <p className="mt-1 text-[12.5px] text-ink2">管理本地推理后端，一键启停或设为默认引擎。</p>
                </div>
                <div className="space-y-3">
                  {MIMI_ENGINES.map((eng) => {
                    const isDefault = defaultEngine === eng.id;
                    const isLive = eng.id === "splash" && engineRunning;
                    return (
                      <Card key={eng.id} selected={isLive} className="flex flex-wrap items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="h-3 w-3 rounded-[4px]" style={{ background: eng.accent }} />
                            <span className="text-[14.5px] font-semibold text-ink">{eng.name}</span>
                            <Tag>{eng.version}</Tag>
                            {isLive ? <Pill tone="good" dot pulse>运行中</Pill> : null}
                            {isDefault ? <Pill tone="accent">默认</Pill> : null}
                          </div>
                          <p className="mt-1.5 text-[12.5px] text-ink2">{eng.description}</p>
                          <div className="mt-1 font-mono text-[11px] text-ink3">
                            {eng.backend} · :{eng.port}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {eng.id === "splash" ? (
                            <Button
                              size="xs"
                              variant={isLive ? "danger" : "primary"}
                              onClick={onToggleEngine}
                            >
                              {isLive ? "停止" : "启动"}
                            </Button>
                          ) : null}
                          <Button
                            size="xs"
                            variant={isDefault ? "soft" : "secondary"}
                            onClick={() => {
                              setDefaultEngine(eng.id);
                              toast.success(`已将 ${eng.name} 设为默认引擎`);
                            }}
                          >
                            {isDefault ? "当前默认" : "设为默认"}
                          </Button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </>
            ) : section === "logs" ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] font-bold text-ink">运行日志</h2>
                    <p className="mt-1 text-[12.5px] text-ink2">引擎启动、KV 命中与本机网关请求实时轨迹。</p>
                  </div>
                  <SearchInput
                    size="sm"
                    value={logQuery}
                    onChange={setLogQuery}
                    placeholder="过滤日志…"
                    containerClassName="w-[210px]"
                  />
                </div>
                <div className="code-surface divide-y divide-line/50 overflow-hidden rounded-[14px] font-mono text-[11.5px]">
                  {filteredLogs.map((entry) => (
                    <div key={entry.id} className="flex flex-wrap items-baseline gap-2.5 px-4 py-2.5">
                      <span className="text-ink3">{entry.time}</span>
                      <span
                        className={cx(
                          "font-semibold",
                          entry.level === "WARN" ? "text-warn" : entry.level === "DEBUG" ? "text-ink3" : "text-good",
                        )}
                      >
                        {entry.level}
                      </span>
                      <span className="rounded bg-well px-1.5 py-0.5 text-[10px] text-accent">
                        {entry.source}
                      </span>
                      <span className="min-w-0 flex-1 text-ink">{entry.message}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : section === "interface" ? (
              <>
                <div>
                  <h2 className="text-[18px] font-bold text-ink">本机接口</h2>
                  <p className="mt-1 text-[12.5px] text-ink2">同一端口同时兼容 OpenAI `/v1` 与 Anthropic `/v1/messages`。</p>
                </div>
                <SettingsGroup title="网关监听">
                  <Row title="监听端口" detail="修改后点击重启网关生效">
                    <div className="flex items-center gap-2">
                      <Input
                        value={gatewayPort}
                        onChange={(e) => setGatewayPort(e.target.value)}
                        className="!h-[30px] !w-[92px] font-mono text-[12px]"
                      />
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => toast.success(`网关已重启`, `监听 127.0.0.1:${gatewayPort}`)}
                      >
                        重启网关
                      </Button>
                    </div>
                  </Row>
                  <Row title="OpenAI 兼容接口" detail={`http://127.0.0.1:${gatewayPort}/v1`}>
                    <div className="flex items-center gap-2">
                      <CopyButton text={`http://127.0.0.1:${gatewayPort}/v1`} size="iconXs" label="复制 OpenAI 地址" />
                      <Switch checked={openaiCompat} onChange={setOpenaiCompat} />
                    </div>
                  </Row>
                  <Row title="Anthropic 兼容接口" detail={`http://127.0.0.1:${gatewayPort}`}>
                    <div className="flex items-center gap-2">
                      <CopyButton text={`http://127.0.0.1:${gatewayPort}`} size="iconXs" label="复制 Claude 地址" />
                      <Switch checked={claudeCompat} onChange={setClaudeCompat} />
                    </div>
                  </Row>
                </SettingsGroup>
              </>
            ) : section === "chat" ? (
              <>
                <div>
                  <h2 className="text-[18px] font-bold text-ink">对话与思考</h2>
                  <p className="mt-1 text-[12.5px] text-ink2">控制默认思考强度、上下文窗口与推理优化项。</p>
                </div>
                <SettingsGroup title="默认策略">
                  <Row title="默认思考强度" detail="与对话页输入框右下角 5 档选择器实时同步">
                    <Select<ThinkingLevel>
                      size="sm"
                      className="w-[210px]"
                      value={thinking}
                      onChange={onThinkingChange}
                      options={MIMI_THINKING_LEVELS.map((lv) => ({ value: lv.id, label: `${lv.label} · ${lv.description}` }))}
                    />
                  </Row>
                  <Row title="Flash Attention 2" detail="降低长上下文显存占用并提升预填速度">
                    <Switch checked={flashAttn} onChange={setFlashAttn} />
                  </Row>
                  <Row title="默认上下文上限" detail="影响 KV Cache 预分配内存">
                    <div className="w-[180px]">
                      <Slider
                        value={ctxLen}
                        min={16}
                        max={256}
                        step={16}
                        onChange={setCtxLen}
                        showValue
                        formatValue={(v) => `${v}K`}
                      />
                    </div>
                  </Row>
                </SettingsGroup>
              </>
            ) : (
              <>
                <Callout
                  tone="info"
                  title="实时联动说明"
                  description="这里的主题色、明暗模式、图标字重与减少动效开关会直接控制整座官网与 MIMI Studio！"
                />
                <SettingsGroup title="外观与图标体系">
                  <Row title="主题强调色" detail={`当前：${accent}（WCAG 对比度校准）`}>
                    <AccentPicker size="sm" />
                  </Row>
                  <Row title="显示模式" detail="支持浅色、深色或跟随系统">
                    <Select<ThemeMode>
                      size="sm"
                      className="w-[200px]"
                      value={mode}
                      onChange={(v) => {
                        setMode(v);
                        toast.info("显示模式已更新", v);
                      }}
                      options={[
                        { value: "light", label: "浅色" },
                        { value: "dark", label: "深色" },
                        { value: "system", label: "跟随系统" },
                      ]}
                    />
                  </Row>
                  <Row title="Phosphor 图标字重" detail="全局实时切换 77 枚图标笔画粗细">
                    <Select<IconWeight>
                      size="sm"
                      className="w-[200px]"
                      value={iconWeight}
                      onChange={setIconWeight}
                      options={[
                        { value: "duotone", label: "Duotone（默认双色）" },
                        { value: "regular", label: "Regular" },
                        { value: "light", label: "Light" },
                        { value: "bold", label: "Bold" },
                        { value: "fill", label: "Fill" },
                      ]}
                    />
                  </Row>
                  <Row title="减少动效" detail="降级弹簧动画为无扰瞬时状态">
                    <Switch checked={reducedMotion} onChange={setReducedMotion} />
                  </Row>
                </SettingsGroup>
                <SettingsGroup title="全局快捷键">
                  <Row title="命令面板" detail="搜索模型、页面与主题"><Kbd keys={["⌘", "K"]} /></Row>
                  <Row title="新对话" detail="立即开启空白对话"><Kbd keys={["⌘", "N"]} /></Row>
                  <Row title="偏好设置" detail="打开当前设置视图"><Kbd keys={["⌘", ","]} /></Row>
                </SettingsGroup>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
