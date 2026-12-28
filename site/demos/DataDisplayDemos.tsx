// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";
import {
  Button,
  CodeBlock,
  Empty,
  MarqueeText,
  Metric,
  Pill,
  Progress,
  PulseDot,
  ResourceMeter,
  Row,
  SectionHeader,
  Sparkline,
  Switch,
  SwitcherList,
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
  Tag,
  toast,
} from "../../src";
import { DemoSection } from "./DemoSection";

export function PillTagDemo() {
  const [tags, setTags] = useState(["React 19", "Tailwind v4", "TypeScript"]);

  return (
    <div className="space-y-4">
      <DemoSection title="Pill 状态胶囊" description="6 种色调、圆点呼吸、图标、sm/md 尺寸与可移除。">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone="good" dot pulse>在线</Pill>
          <Pill tone="info" dot>处理中</Pill>
          <Pill tone="warn" icon="warning">警告</Pill>
          <Pill tone="bad" icon="alertCircle">失败</Pill>
          <Pill tone="accent" size="sm" icon="spark">新功能</Pill>
          <Pill tone="neutral" onRemove={() => toast.info("已点击移除")}>可移除</Pill>
          <PulseDot color="var(--good)" active />
        </div>
      </DemoSection>

      <DemoSection title="Tag 等宽标签（支持色调与移除）">
        <div className="flex flex-wrap items-center gap-2">
          <Tag>neutral</Tag>
          <Tag tone="accent" icon="code">v0.4.7</Tag>
          <Tag tone="good" size="md">stable</Tag>
          {tags.map((t) => (
            <Tag key={t} tone="info" onRemove={() => setTags((p) => p.filter((x) => x !== t))}>
              {t}
            </Tag>
          ))}
        </div>
      </DemoSection>
    </div>
  );
}

export function MetricDemo() {
  return (
    <DemoSection title="数值读数与内嵌趋势" description="支持单位、涨跌徽标、实时脉动点与 Sparkline 插槽。">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Metric
          label="吞吐速率"
          value="1,284"
          unit="req/s"
          delta="+14.2%"
          deltaTone="good"
          live
          sparkline={<Sparkline data={[18, 22, 20, 29, 34, 31, 38]} width={96} height={28} />}
        />
        <Metric label="错误率" value="0.08" unit="%" delta="-0.02%" deltaTone="good" />
      </div>
    </DemoSection>
  );
}

export function ProgressDemo() {
  const [val, setVal] = useState(64);
  return (
    <div className="space-y-4">
      <DemoSection title="Progress 尺寸、标签、色调与不确定态">
        <div className="max-w-[460px] space-y-4">
          <Progress value={val} size="sm" label="sm 轨道" showValue />
          <Progress value={val} size="md" tone="good" label="md 轨道（good）" showValue />
          <Progress value={val} size="lg" tone="warn" label="lg 轨道（warn）" showValue />
          <Progress value={3} max={5} label="自定义 max (3 / 5)" showValue />
          <Progress value={0} indeterminate tone="accent" label="不确定进度" />
          <div className="flex gap-2">
            <Button size="xs" variant="secondary" onClick={() => setVal(Math.max(10, val - 15))}>-15%</Button>
            <Button size="xs" variant="secondary" onClick={() => setVal(Math.min(100, val + 15))}>+15%</Button>
          </div>
        </div>
      </DemoSection>

      <DemoSection title="ResourceMeter 多段占比条">
        <ResourceMeter
          label="存储空间配额"
          total={100}
          unit="GB"
          segments={[
            { key: "data", label: "业务数据", value: 38, color: "var(--accent-fill)" },
            { key: "cache", label: "缓存", value: 18, color: "var(--info)" },
            { key: "logs", label: "日志", value: 12, color: "var(--warn)" },
          ]}
        />
      </DemoSection>
    </div>
  );
}

export function RowDemo() {
  const [on, setOn] = useState(true);
  return (
    <DemoSection title="SectionHeader 与 Row">
      <SectionHeader
        icon="settings"
        title="偏好设置"
        detail="带图标、数量徽标与操作按钮的区块头"
        badge={3}
        actions={<Button size="xs" variant="ghost">重置</Button>}
      />
      <div className="rounded-[12px] border border-line bg-surface px-4">
        <Row icon="globe" title="自动地区选择" detail="就近路由请求">
          <Switch checked={on} onChange={setOn} size="sm" label="自动地区选择" />
        </Row>
        <Row
          icon="shield"
          title="安全审计日志"
          detail="整行可点击并支持键盘回车"
          onClick={() => toast.info("打开审计日志")}
        >
          <span className="text-[12px] text-ink3">查看 →</span>
        </Row>
        <Row icon="lock" title="只读锁定项" detail="disabled 禁用态" disabled>
          <Switch checked={false} onChange={() => {}} size="sm" disabled label="锁定" />
        </Row>
      </div>
    </DemoSection>
  );
}

export function SwitcherListDemo() {
  const [active, setActive] = useState("prod");
  return (
    <DemoSection title="分组切换列表" description="支持组头徽标与共享 layoutId 弹性选中背景。">
      <div className="max-w-[340px] rounded-[12px] border border-line bg-surface p-2">
        <SwitcherList
          label="环境切换"
          groups={[
            {
              key: "core",
              name: "云端集群",
              badge: 2,
              rows: [
                { key: "prod", label: "Production", meta: <span className="font-mono text-[10px] text-ink3">us-west</span>, selected: active === "prod", onSelect: () => setActive("prod") },
                { key: "stage", label: "Staging", meta: <span className="font-mono text-[10px] text-ink3">ap-east</span>, selected: active === "stage", onSelect: () => setActive("stage") },
              ],
            },
            {
              key: "local",
              name: "本地",
              rows: [
                { key: "dev", label: "Localhost", selected: active === "dev", onSelect: () => setActive("dev") },
              ],
            },
          ]}
        />
      </div>
    </DemoSection>
  );
}

export function MarqueeTextDemo() {
  return (
    <DemoSection title="溢出悬浮滚动" description="窄宽容器内悬停文字即可平滑查看完整内容。">
      <div className="w-[180px] rounded-[8px] border border-line bg-well/50 px-3 py-2 text-[12.5px] text-ink">
        <MarqueeText text="very-long-configuration-filename-2026-production.json" className="block" />
      </div>
    </DemoSection>
  );
}

export function EmptyDemo() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <DemoSection title="标准尺寸 (md)">
        <Empty
          icon="folder"
          title="暂无项目"
          detail="创建一个新项目以开始配置工作流。"
          action={<Button size="sm" variant="primary" icon="plus">新建项目</Button>}
        />
      </DemoSection>
      <DemoSection title="紧凑尺寸 (sm)">
        <Empty
          size="sm"
          icon="search"
          title="没有匹配项"
          detail="尝试缩短关键词或清除筛选。"
          action={<Button size="xs" variant="secondary">清除筛选</Button>}
        />
      </DemoSection>
    </div>
  );
}

export function TableDemo() {
  const [selectedId, setSelectedId] = useState("button");
  const [showEmpty, setShowEmpty] = useState(false);
  const rows = [
    { id: "button", name: "Button", category: "基础原子", exports: 3, tone: "good" as const, status: "稳定" },
    { id: "select", name: "Select", category: "表单输入", exports: 1, tone: "good" as const, status: "稳定" },
    { id: "table", name: "Table", category: "数据展示", exports: 7, tone: "accent" as const, status: "新增" },
  ];

  return (
    <div className="space-y-4">
      <DemoSection
        title="交互行、选中态、斑马纹与空状态"
        description="支持 sm/md 密度、stickyHeader、nested-interactive 点击保护与 TableEmpty。"
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Button size="xs" variant="outline" active={showEmpty} onClick={() => setShowEmpty((v) => !v)}>
              {showEmpty ? "显示数据" : "模拟空状态"}
            </Button>
          </div>
          <Table striped>
            <TableHeader>
              <TableRow>
                <TableHead>组件</TableHead>
                <TableHead>分类</TableHead>
                <TableHead align="right">导出符号</TableHead>
                <TableHead align="right">状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {showEmpty ? (
                <TableEmpty
                  colSpan={4}
                  title="暂无匹配组件"
                  detail="点击上方按钮恢复示例数据。"
                  action={<Button size="xs" onClick={() => setShowEmpty(false)}>恢复数据</Button>}
                />
              ) : (
                rows.map((r) => (
                  <TableRow
                    key={r.id}
                    interactive
                    selected={selectedId === r.id}
                    onClick={() => setSelectedId(r.id)}
                  >
                    <TableCell mono className="font-semibold text-ink">{r.name}</TableCell>
                    <TableCell muted>{r.category}</TableCell>
                    <TableCell align="right" mono>{r.exports}</TableCell>
                    <TableCell align="right">
                      <Pill tone={r.tone} size="sm">{r.status}</Pill>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </DemoSection>
    </div>
  );
}

export function CodeBlockDemo() {
  return (
    <div className="space-y-4">
      <DemoSection title="单行命令模式 (compact)" description="带可选前缀与一键复制，适合安装指令与 import 语句。">
        <div className="space-y-2.5">
          <CodeBlock compact prefix="$" code="npm install midou-ui motion" copyLabel="复制命令" copiedLabel="已复制" />
          <CodeBlock compact code='import { Table, CodeBlock } from "midou-ui";' copyLabel="复制导入" copiedLabel="已复制" />
        </div>
      </DemoSection>
      <DemoSection title="多行语法高亮与行号">
        <CodeBlock
          title="Example.tsx"
          copyLabel="复制代码"
          copiedLabel="已复制"
          code={`import { Button, toast } from "midou-ui";

export function SaveAction() {
  // 语义 Token 高亮自动跟随明暗主题
  return (
    <Button variant="primary" onClick={() => toast.success("已保存")}>
      保存配置
    </Button>
  );
}`}
        />
      </DemoSection>
    </div>
  );
}
