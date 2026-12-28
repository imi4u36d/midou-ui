// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";
import {
  AppShell,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Grid,
  GridItem,
  IconButton,
  Pill,
  Row,
  ScrollArea,
  Segmented,
  SettingsGroup,
  SidebarNav,
  SplitPane,
  StatCard,
  Switch,
  TabPanel,
  Tabs,
  Toolbar,
  type ScrollAreaVisibility,
} from "../../src";
import { DemoSection } from "./DemoSection";

export function CardDemo() {
  const [selected, setSelected] = useState(0);
  return (
    <div className="space-y-4">
      <DemoSection title="6 种表面变体与选中态" description="default / well / glass / interactive / accent / dashed。">
        <Grid cols={3} gap="sm">
          {(["default", "well", "glass", "interactive", "accent", "dashed"] as const).map((v, idx) => (
            <Card
              key={v}
              variant={v}
              padding="sm"
              selected={selected === idx}
              onClick={() => setSelected(idx)}
              className="cursor-pointer"
            >
              <div className="font-mono text-[12px] font-semibold text-ink">{v}</div>
              <div className="mt-1 text-[11.5px] text-ink3">点击体验选中描边</div>
            </Card>
          ))}
        </Grid>
      </DemoSection>

      <DemoSection title="CardHeader / Content / Footer 与 StatCard">
        <Grid cols={2} gap="sm">
          <Card padding="none">
            <CardHeader title="服务状态" description="最后检查 1 分钟前" actions={<Pill tone="good" size="sm" dot>正常</Pill>} />
            <CardContent className="text-[12.5px] text-ink2">所有节点运行稳定，无待处理告警。</CardContent>
            <CardFooter>
              <Button size="xs" variant="ghost">查看日志</Button>
              <Button size="xs" variant="primary">刷新</Button>
            </CardFooter>
          </Card>
          <StatCard label="平均响应" value="42" unit="ms" delta="-8 ms" deltaTone="good" icon="clock" footer="最近 24 小时" />
        </Grid>
      </DemoSection>

      <DemoSection title="SettingsGroup 设置分组容器">
        <SettingsGroup title="通用偏好" description="自动管理内部 Row 分割线">
          <Row title="自动更新" detail="后台检测新版本">
            <Switch checked onChange={() => {}} size="sm" label="自动更新" />
          </Row>
          <Row title="启用缓存" detail="加速重复查询">
            <Switch checked={false} onChange={() => {}} size="sm" label="启用缓存" />
          </Row>
        </SettingsGroup>
      </DemoSection>
    </div>
  );
}

export function TabsDemo() {
  const [tab, setTab] = useState<"overview" | "members" | "logs">("overview");
  const [variant, setVariant] = useState<"underline" | "pill">("underline");
  const opts = [
    { value: "overview" as const, label: "概览", icon: "overview" as const },
    { value: "members" as const, label: "成员", icon: "shield" as const, badge: 6 },
    { value: "logs" as const, label: "日志", icon: "logs" as const },
  ];

  return (
    <DemoSection title="下划线与胶囊变体" description="支持图标、数量徽标、通栏布局与 TabPanel 平滑切换。">
      <div className="space-y-4">
        <Segmented
          size="xs"
          value={variant}
          onChange={setVariant}
          options={[
            { value: "underline", label: "underline" },
            { value: "pill", label: "pill" },
          ]}
        />
        <Tabs value={tab} onChange={setTab} variant={variant} options={opts} />
        <TabPanel activeKey={tab} className="rounded-[10px] border border-line bg-well/40 p-4 text-[13px] text-ink2">
          当前激活标签：<strong className="text-ink">{tab}</strong>
        </TabPanel>
        <Tabs fullWidth size="sm" variant="pill" value={tab} onChange={setTab} options={opts} />
      </div>
    </DemoSection>
  );
}

export function SidebarNavDemo() {
  const [active, setActive] = useState("home");
  const [collapsed, setCollapsed] = useState(false);

  return (
    <DemoSection title="分组导航与折叠态" description="折叠后自动居中图标并附带右侧 Tooltip。">
      <div className="space-y-3">
        <Button size="xs" variant="secondary" icon="sidebar" onClick={() => setCollapsed((v) => !v)}>
          {collapsed ? "展开侧栏" : "折叠侧栏"}
        </Button>
        <div
          className="h-[260px] overflow-hidden rounded-[12px] border border-line transition-[width] duration-200"
          style={{ width: collapsed ? 64 : 220 }}
        >
          <SidebarNav
            collapsed={collapsed}
            value={active}
            onChange={setActive}
            groups={[
              {
                key: "main",
                title: "主要",
                items: [
                  { key: "home", label: "总览", icon: "overview" },
                  { key: "tasks", label: "任务", icon: "logs", badge: 4, dotTone: "good" },
                ],
              },
              {
                key: "sys",
                title: "系统",
                items: [
                  { key: "settings", label: "设置", icon: "settings" },
                ],
              },
            ]}
          />
        </div>
      </div>
    </DemoSection>
  );
}

export function ToolbarDemo() {
  return (
    <DemoSection title="三段式对齐工具栏" description="left / center / right 插槽与可选毛玻璃材质。">
      <div className="overflow-hidden rounded-[12px] border border-line">
        <Toolbar
          glass
          left={<strong className="text-[13.5px]">项目管理</strong>}
          center={<span className="font-mono text-[11px] text-ink3">24 个条目</span>}
          right={
            <>
              <IconButton icon="filter" label="筛选" />
              <Button size="sm" variant="primary" icon="plus">新建</Button>
            </>
          }
        />
      </div>
    </DemoSection>
  );
}

export function AppShellDemo() {
  const [nav, setNav] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(true);

  return (
    <DemoSection title="桌面三栏应用骨架" description="可折叠左侧栏 + 顶部工具栏 + 按需展开右侧检查器。">
      <div className="h-[300px]">
        <AppShell
          sidebarCollapsed={collapsed}
          sidebarWidth={180}
          collapsedSidebarWidth={56}
          inspectorOpen={inspectorOpen}
          inspectorWidth={180}
          sidebar={
            <SidebarNav
              collapsed={collapsed}
              value={nav}
              onChange={setNav}
              groups={[
                {
                  key: "g1",
                  title: "工作区",
                  items: [
                    { key: "overview", label: "概览", icon: "overview" },
                    { key: "files", label: "文件", icon: "folder" },
                    { key: "settings", label: "设置", icon: "settings" },
                  ],
                },
              ]}
            />
          }
          header={
            <Toolbar
              left={
                <IconButton
                  icon="sidebar"
                  label="折叠侧栏"
                  onClick={() => setCollapsed((v) => !v)}
                />
              }
              right={
                <Button size="xs" variant="secondary" onClick={() => setInspectorOpen((v) => !v)}>
                  {inspectorOpen ? "隐藏检查器" : "打开检查器"}
                </Button>
              }
            />
          }
          inspector={
            <div className="p-3 text-[12px] text-ink2">
              <div className="font-semibold text-ink">检查器</div>
              <p className="mt-1 text-ink3">当前页：{nav}</p>
            </div>
          }
        >
          <div className="p-4 text-[13px] text-ink2">主工作区内容（{nav}）</div>
        </AppShell>
      </div>
    </DemoSection>
  );
}

export function SplitPaneDemo() {
  return (
    <DemoSection title="可拖拽分栏" description="拖动中间分隔条调整比例，双击恢复默认 50/50。">
      <div className="h-[180px] overflow-hidden rounded-[12px] border border-line bg-well/30">
        <SplitPane
          defaultRatio={0.45}
          primary={<div className="flex h-full items-center justify-center text-[12.5px] text-ink2">左侧面板</div>}
          secondary={<div className="flex h-full items-center justify-center text-[12.5px] text-ink2">右侧面板</div>}
        />
      </div>
    </DemoSection>
  );
}

export function GridDemo() {
  return (
    <DemoSection title="网格与跨列（GridItem）" description="支持固定列数、auto-fill 自适应列宽与 colSpan。">
      <Grid cols={3} gap="sm">
        <GridItem colSpan={2}>
          <div className="rounded-[10px] border border-line bg-well/50 p-4 text-center font-mono text-[12px] text-ink2">
            colSpan=2
          </div>
        </GridItem>
        <GridItem>
          <div className="rounded-[10px] border border-line bg-well/50 p-4 text-center font-mono text-[12px] text-ink2">
            colSpan=1
          </div>
        </GridItem>
      </Grid>
    </DemoSection>
  );
}

export function ScrollAreaDemo() {
  const [vis, setVis] = useState<ScrollAreaVisibility>("auto");
  return (
    <DemoSection title="悬浮自定义滚动条与边缘渐隐" description="支持 vertical / horizontal / both 与 auto / always / hover。">
      <div className="space-y-3">
        <Segmented<ScrollAreaVisibility>
          size="xs"
          value={vis}
          onChange={setVis}
          options={[
            { value: "auto", label: "auto" },
            { value: "always", label: "always" },
            { value: "hover", label: "hover" },
          ]}
        />
        <ScrollArea maxHeight={180} fade scrollbarVisibility={vis} className="rounded-[10px] border border-line bg-well/30 p-2">
          <div className="space-y-1.5 pr-2">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="rounded-[8px] border border-line bg-surface px-3 py-2 text-[12px] text-ink2">
                日志条目 #{i + 1} · 滚动查看边缘渐隐效果
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </DemoSection>
  );
}

export function BreadcrumbDemo() {
  return (
    <div className="space-y-4">
      <DemoSection title="基础层级与自定义分隔符" description="语义化 <nav><ol><li>，末项自动标注 aria-current='page'。">
        <div className="space-y-4">
          <Breadcrumb
            items={[
              { label: "首页", icon: "overview", onClick: () => {} },
              { label: "组件", onClick: () => {} },
              { label: "Breadcrumb" },
            ]}
          />
          <Breadcrumb
            size="sm"
            separator="›"
            items={[
              { label: "工作区", onClick: () => {} },
              { label: "设置", onClick: () => {} },
              { label: "外观与主题" },
            ]}
          />
        </div>
      </DemoSection>
    </div>
  );
}
