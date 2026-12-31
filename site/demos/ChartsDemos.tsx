// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";
import {
  AreaChart,
  BarChart,
  Checkbox,
  DonutChart,
  HeatmapChart,
  MiniRing,
  RadialGauge,
  Segmented,
  Sparkline,
} from "../../src";
import { DemoSection } from "./DemoSection";

export function AreaChartDemo() {
  const [curved, setCurved] = useState(true);
  const [showArea, setShowArea] = useState(true);
  return (
    <DemoSection title="平滑面积 / 折线图" description="点击图例可切换系列显隐，悬浮查看精确读数。">
      <div className="mb-3 flex gap-4">
        <Checkbox size="sm" checked={curved} onChange={setCurved} label="曲线平滑 (curved)" />
        <Checkbox size="sm" checked={showArea} onChange={setShowArea} label="面积填充 (showArea)" />
      </div>
      <AreaChart
        curved={curved}
        showArea={showArea}
        height={200}
        labels={["00:00", "04:00", "08:00", "12:00", "16:00", "20:00"]}
        series={[
          { key: "req", label: "请求", data: [120, 95, 180, 260, 210, 290] },
          { key: "ok", label: "命中缓存", data: [60, 50, 110, 175, 140, 195], color: "var(--info)" },
        ]}
      />
    </DemoSection>
  );
}

type BarDemoMode = "stacked" | "percent" | "grouped";

const BAR_DEMO_SAVINGS = ["¥19.40", "¥28.60", "¥34.20", "¥117.05", "¥6.80", "¥21.50", "¥26.10"];

function formatDemoToken(v: number): string {
  if (!v || v <= 0) return "0";
  if (v >= 1000) return `${(v / 1000).toFixed(1).replace(/\.0$/, "")}B`;
  if (v >= 10) return `${Math.round(v)}M`;
  return `${Number(v.toFixed(1))}M`;
}

export function BarChartDemo() {
  const [mode, setMode] = useState<BarDemoMode>("stacked");
  const stackedProp = mode === "percent" ? "percent" : mode === "stacked";

  return (
    <DemoSection
      title="分组与连续实心堆叠柱状图"
      description="支持单柱多类型无缝堆叠、极小段可见保底、段级悬停聚焦、图例双向联动与 Tooltip 页脚扩展槽。"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Segmented<BarDemoMode>
          size="xs"
          value={mode}
          onChange={setMode}
          options={[
            { value: "stacked", label: "堆叠（连续柱身）" },
            { value: "percent", label: "100% 占比" },
            { value: "grouped", label: "分组对比" },
          ]}
        />
        <span className="num text-[11.5px] text-ink3">
          近 7 日活跃 · 共 12,111 次 · 1.9B tok
        </span>
      </div>
      <BarChart
        stacked={stackedProp}
        height={210}
        labels={["12/23", "12/24", "12/25", "12/26", "12/27", "12/28", "12/29"]}
        series={[
          { key: "miss", label: "输入·未命中", data: [180, 90, 290, 1200, 42, 145, 220] },
          { key: "hit", label: "输入·命中", data: [95, 160, 0, 0, 12, 58, 36], color: "var(--warn)" },
          { key: "out", label: "输出", data: [18, 22, 28, 3.3, 16, 19, 24], color: "var(--info)" },
        ]}
        formatValue={formatDemoToken}
        formatAxisValue={mode === "percent" ? undefined : formatDemoToken}
        totalLabel="总 token"
        renderTooltipFooter={(ctx) => (
          <div className="flex items-center justify-between gap-4 text-[11.5px]">
            <span className="inline-flex items-center gap-1.5 text-ink2">
              <span className="h-2 w-2 rounded-full bg-accent-fill" />
              节省
            </span>
            <span className="num font-mono font-semibold text-accent">
              {BAR_DEMO_SAVINGS[ctx.index]}
            </span>
          </div>
        )}
      />
    </DemoSection>
  );
}

export function DonutChartDemo() {
  return (
    <DemoSection title="交互式环形图" description="悬浮扇区或图例更新中心数值与百分比。">
      <DonutChart
        size={156}
        thickness={16}
        centerLabel="总计"
        centerValue="100"
        unit="GB"
        data={[
          { key: "data", label: "核心数据", value: 46 },
          { key: "media", label: "媒体资源", value: 28 },
          { key: "cache", label: "临时缓存", value: 14 },
          { key: "free", label: "可用空间", value: 12 },
        ]}
      />
    </DemoSection>
  );
}

export function RadialGaugeDemo() {
  return (
    <DemoSection title="圆环 / 半圆仪表盘与 MiniRing">
      <div className="flex flex-wrap items-center justify-around gap-6 py-2">
        <RadialGauge value={64} label="CPU" size={124} arc="ring" />
        <RadialGauge value={82} label="内存" size={124} arc="semi" />
        <div className="flex items-center gap-4">
          <MiniRing value={42} size={42} />
          <MiniRing value={78} size={42} />
          <MiniRing value={93} size={42} />
        </div>
      </div>
    </DemoSection>
  );
}

export function SparklineDemo() {
  return (
    <DemoSection title="超轻量迷你趋势线">
      <div className="flex flex-wrap items-center gap-8">
        <Sparkline data={[12, 18, 16, 26, 22, 34, 30, 42]} width={150} height={38} />
        <Sparkline data={[40, 34, 36, 28, 22, 26, 18]} width={150} height={38} color="var(--good)" live={false} />
      </div>
    </DemoSection>
  );
}

export function HeatmapChartDemo() {
  const data = Array.from({ length: 84 }, (_, i) => ({
    label: `Day ${i + 1}`,
    value: Math.round(((i * 11) % 15) + Math.abs(Math.sin(i * 0.45)) * 10),
  }));
  return (
    <DemoSection title="热力矩阵图" description="悬浮任意格子查看明细。">
      <HeatmapChart data={data} rows={7} cellSize={13} gap={4} unit="次" />
    </DemoSection>
  );
}
