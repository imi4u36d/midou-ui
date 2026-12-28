# midou-ui — Canonical Generic Page Recipes

> 面向 AI 编码助手的 4 套通用页面组合配方，开箱即用。

## 通用工作台骨架

> 可折叠侧栏 + 顶栏工具栏 + 主内容区 + 按需右侧检查器

- **标签**：`Layout` `Navigation` `Desktop`
- **核心组件**：`AppShell`, `SidebarNav`, `Toolbar`, `Button`, `SearchInput`, `Tabs`, `Card`
- **设计说明**：用 AppShell 搭建清晰三栏结构，SidebarNav 负责分组导航，Toolbar 放置页面标题与筛选操作，主区通过 Tabs 切换子视图。

**推荐 Prompt：**
> 请使用 midou-ui 构建一个通用工作台页面：使用 AppShell + SidebarNav + Toolbar 作为外层骨架，工具栏左侧放置 IconButton 折叠控制与带快捷键提示的 SearchInput，右侧放 Button 主操作，内容区使用 Tabs 和 Card 组织。仅使用语义 Token，不要硬编码颜色。

```tsx
import { useState } from "react";
import {
  AppShell, SidebarNav, Toolbar, SearchInput,
  Button, IconButton, Tabs, Card,
} from "midou-ui";

export function WorkspacePage() {
  const [nav, setNav] = useState("overview");
  const [tab, setTab] = useState<"all" | "active">("all");
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);

  return (
    <AppShell
      sidebarCollapsed={collapsed}
      sidebar={
        <SidebarNav
          collapsed={collapsed}
          value={nav}
          onChange={setNav}
          groups={[
            {
              key: "main",
              title: "导航",
              items: [
                { key: "overview", label: "总览", icon: "overview" },
                { key: "projects", label: "项目", icon: "folder", badge: 8 },
                { key: "settings", label: "设置", icon: "settings" },
              ],
            },
          ]}
        />
      }
      header={
        <Toolbar
          left={
            <>
              <IconButton icon="sidebar" label="切换侧栏" onClick={() => setCollapsed((v) => !v)} />
              <SearchInput value={query} onChange={setQuery} size="sm" shortcut={["⌘", "K"]} placeholder="搜索…" />
            </>
          }
          right={
            <Button variant="primary" size="sm" icon="plus">新建项目</Button>
          }
        />
      }
    >
      <div className="space-y-4 p-5">
        <Tabs
          value={tab}
          onChange={setTab}
          options={[
            { value: "all", label: "全部", badge: 8 },
            { value: "active", label: "进行中", badge: 3 },
          ]}
        />
        <Card>主工作区内容</Card>
      </div>
    </AppShell>
  );
}
```

---

## 数据监控仪表盘

> KPI 指标卡 + 面积趋势 + 分组柱状 + 环形占比

- **标签**：`Charts` `KPI` `Grid`
- **核心组件**：`Grid`, `GridItem`, `StatCard`, `Card`, `CardHeader`, `AreaChart`, `BarChart`, `DonutChart`, `Progress`
- **设计说明**：顶部使用 Grid + StatCard 呈现核心读数，中部组合 AreaChart、DonutChart 与 BarChart，底部用 Progress 或 ResourceMeter 展示容量。

**推荐 Prompt：**
> 请使用 midou-ui 构建数据监控仪表盘：Grid + StatCard + AnimatedNumber 呈现顶部指标，AreaChart 展示趋势，DonutChart 展示占比，Progress(label + showValue) 展示配额。不要额外引入第三方图表库。

```tsx
import {
  Grid, GridItem, StatCard, Card, CardHeader, CardContent,
  AreaChart, DonutChart, Progress, AnimatedNumber,
} from "midou-ui";

export function DashboardPage() {
  return (
    <div className="space-y-4">
      <Grid cols={4} gap="md">
        <StatCard label="请求量" value={<AnimatedNumber value={12840} />} delta="+14.2%" deltaTone="good" icon="pulse" />
        <StatCard label="平均延迟" value={<AnimatedNumber value={42} />} unit="ms" delta="-6 ms" deltaTone="good" icon="clock" />
        <StatCard label="成功率" value="99.94" unit="%" icon="checkCircle" />
        <StatCard label="活跃节点" value={16} icon="cpu" />
      </Grid>

      <Grid cols={3} gap="md">
        <GridItem colSpan={2}>
          <Card padding="none">
            <CardHeader title="吞吐趋势" description="最近 24 小时" />
            <CardContent>
              <AreaChart
                labels={["00:00", "06:00", "12:00", "18:00", "22:00"]}
                series={[{ key: "rps", label: "RPS", data: [120, 180, 310, 260, 295] }]}
                height={200}
              />
            </CardContent>
          </Card>
        </GridItem>
        <Card padding="none">
          <CardHeader title="资源分布" />
          <CardContent className="space-y-4">
            <DonutChart
              size={140}
              centerValue="64"
              centerLabel="GB"
              data={[
                { key: "used", label: "已用", value: 38 },
                { key: "cache", label: "缓存", value: 12 },
                { key: "free", label: "空闲", value: 14 },
              ]}
            />
            <Progress value={78} label="磁盘配额" showValue tone="warn" />
          </CardContent>
        </Card>
      </Grid>
    </div>
  );
}
```

---

## 表单与偏好设置页

> 结构化字段校验、分组开关、分组下拉与刻度滑块

- **标签**：`Forms` `Settings` `Validation`
- **核心组件**：`SettingsGroup`, `Row`, `Field`, `Input`, `Textarea`, `Select`, `Switch`, `Checkbox`, `Slider`, `Button`
- **设计说明**：用 SettingsGroup + Row 承载偏好设置项，配合 Field 统一表单校验提示，使用 Select(groups/searchable) 与带 marks 的 Slider 覆盖复杂配置。

**推荐 Prompt：**
> 请使用 midou-ui 搭建表单与偏好设置页：使用 SettingsGroup、Row、Field（带 required / description）、Input(clearable)、Textarea(autoResize + showCount)、Select(groups + searchable)、Switch、Slider(marks + showValue)、Checkbox 与 Button。

```tsx
import { useState } from "react";
import {
  SettingsGroup, Row, Field, Input, Textarea,
  Select, Switch, Checkbox, Slider, Button,
} from "midou-ui";

export function SettingsPage() {
  const [name, setName] = useState("生产工作区");
  const [region, setRegion] = useState("ap-east");
  const [autoSave, setAutoSave] = useState(true);
  const [notify, setNotify] = useState(false);
  const [rate, setRate] = useState(60);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <SettingsGroup title="基本信息">
        <div className="space-y-4 py-4">
          <Field label="工作区名称" required description="将显示在导航与通知标题中">
            <Input value={name} onChange={(e) => setName(e.target.value)} clearable onClear={() => setName("")} />
          </Field>
          <Field label="简介">
            <Textarea rows={2} autoResize maxRows={5} showCount maxLength={120} placeholder="填写简介…" />
          </Field>
          <Field label="默认区域">
            <Select
              fullWidth
              searchable
              value={region}
              onChange={setRegion}
              groups={[
                { key: "asia", label: "亚太", options: [{ value: "ap-east", label: "香港" }, { value: "ap-ne", label: "东京" }] },
                { key: "us", label: "北美", options: [{ value: "us-west", label: "美西" }] },
              ]}
            />
          </Field>
        </div>
      </SettingsGroup>

      <SettingsGroup title="运行偏好">
        <Row title="自动保存" detail="编辑后 2 秒自动同步" icon="checkCircle">
          <Switch checked={autoSave} onChange={setAutoSave} label="自动保存" />
        </Row>
        <Row title="并发上限" detail="按节点容量分配请求阈值">
          <div className="w-[200px]">
            <Slider
              value={rate}
              min={10}
              max={100}
              step={10}
              onChange={setRate}
              showValue
              marks={[{ value: 10, label: "10" }, { value: 60, label: "60" }, { value: 100, label: "100" }]}
            />
          </div>
        </Row>
        <div className="flex items-center justify-between py-3.5">
          <Checkbox checked={notify} onChange={setNotify} label="同步发送邮件摘要" />
          <Button variant="primary" size="sm" icon="check">保存设置</Button>
        </div>
      </SettingsGroup>
    </div>
  );
}
```

---

## 筛选条与浮层交互

> 工具栏组合筛选、分段菜单、侧滑抽屉与确认弹窗

- **标签**：`Overlays` `Filters` `Actions`
- **核心组件**：`Toolbar`, `SearchInput`, `Select`, `Segmented`, `Popover`, `MenuLabel`, `MenuItem`, `MenuDivider`, `Drawer`, `Modal`, `Callout`, `Empty`, `toast`
- **设计说明**：展示如何在同一操作栏中保持高度、圆角与幽灵态一致，并合理分工 Popover 菜单、Drawer 详情与 Modal 二次确认。

**推荐 Prompt：**
> 请使用 midou-ui 搭建筛选条与浮层交互：同排组合 SearchInput(sm)、Select(ghost + sm)、纯图标 Segmented(sm) 与 Popover 菜单（包含 MenuLabel / MenuItem / MenuDivider），侧滑详情用 Drawer，危险确认用 Modal，反馈用 toast.success。

```tsx
import { useState } from "react";
import {
  Button, IconButton, SearchInput, Select, Segmented,
  Popover, MenuLabel, MenuItem, MenuDivider,
  Drawer, Modal, Empty, toast, useClickOutside,
} from "midou-ui";

export function FilterToolbarExample() {
  const [q, setQ] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sort, setSort] = useState("recent");
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const menuRef = useClickOutside<HTMLDivElement>(() => setMenuOpen(false));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput value={q} onChange={setQ} size="sm" placeholder="筛选记录…" />
        <Select
          ghost
          size="sm"
          value={sort}
          onChange={setSort}
          options={[
            { value: "recent", label: "最近更新" },
            { value: "name", label: "名称排序" },
          ]}
        />
        <Segmented
          size="sm"
          value={view}
          onChange={setView}
          options={[
            { value: "grid", icon: "overview", ariaLabel: "网格视图" },
            { value: "list", icon: "logs", ariaLabel: "列表视图" },
          ]}
        />
        <div ref={menuRef} className="relative ml-auto">
          <IconButton icon="more" label="更多操作" onClick={() => setMenuOpen((v) => !v)} />
          <Popover open={menuOpen} className="absolute right-0 top-[calc(100%+6px)] z-30 w-[196px]">
            <MenuLabel>快捷操作</MenuLabel>
            <MenuItem icon="sliders" label="筛选抽屉" onClick={() => { setMenuOpen(false); setDrawerOpen(true); }} />
            <MenuDivider />
            <MenuItem icon="trash" label="清空数据" danger onClick={() => { setMenuOpen(false); setConfirmOpen(true); }} />
          </Popover>
        </div>
      </div>

      <Empty size="sm" icon="search" title="暂无匹配项" detail="尝试调整关键词或筛选条件" />

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="高级筛选" side="right" size="sm">
        <p className="text-[13px] text-ink2">在此放置低频多条件筛选表单。</p>
      </Drawer>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        size="sm"
        title="确认清空"
        description="此操作无法撤销。"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setConfirmOpen(false)}>取消</Button>
            <Button variant="danger" size="sm" onClick={() => { setConfirmOpen(false); toast.success("已清空"); }}>确认</Button>
          </>
        }
      >
        <p className="text-[13px] text-ink2">确定要移除当前视图中的全部条目吗？</p>
      </Modal>
    </div>
  );
}
```
