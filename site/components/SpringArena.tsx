// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";
import { motion, useMotionValue, useTransform } from "motion/react";

import {
  Button,
  Icon,
  Segmented,
  springs,
  useReducedMotionPreference,
} from "../../src";
import { SpringCurveSvg } from "./SpringCurveSvg";

type SpringPreset = "tactile" | "smooth" | "gentle" | "bouncy";

const SPRING_META: Record<
  SpringPreset,
  { stiffness: number; damping: number; mass: number }
> = {
  tactile: { stiffness: 560, damping: 34, mass: 0.7 },
  smooth: { stiffness: 420, damping: 34, mass: 0.9 },
  gentle: { stiffness: 320, damping: 30, mass: 0.95 },
  bouncy: { stiffness: 460, damping: 22, mass: 0.7 },
};

export function SpringArena() {
  const reduced = useReducedMotionPreference();
  const [preset, setPreset] = useState<SpringPreset>("bouncy");
  const [pulseSeq, setPulseSeq] = useState(0);
  const [delta, setDelta] = useState({ x: 0, y: 0, dragging: false });

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const lineX2 = useTransform(x, (v) => 160 + v);
  const lineY2 = useTransform(y, (v) => 110 + v);

  const meta = SPRING_META[preset];

  const handleLaunch = () => {
    setPulseSeq((s) => s + 1);
    if (reduced) return;
    x.set(pulseSeq % 2 === 0 ? 96 : -96);
    y.set(pulseSeq % 2 === 0 ? -42 : 42);
    window.setTimeout(() => {
      x.set(0);
      y.set(0);
    }, 16);
  };

  return (
    <div className="craft-frame flex h-full flex-col justify-between gap-5 rounded-[24px] p-6 sm:p-7">
      {/* 极简顶部标题与预设 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[15px] font-semibold text-ink">
            <Icon name="waveform" size={16} className="text-accent" />
            物理弹簧 · 拖拽松手
          </div>
          <div className="mt-1 font-mono text-[11px] text-ink3 tabular-nums">
            stiffness {meta.stiffness} · damping {meta.damping} · mass {meta.mass}
          </div>
        </div>

        <Button
          size="xs"
          variant="soft"
          icon="bolt"
          onClick={handleLaunch}
        >
          弹射测试
        </Button>
      </div>

      {/* 光学坐标阻尼舞台 */}
      <div className="craft-stage-dots relative flex h-[240px] items-center justify-center overflow-hidden rounded-[18px] border border-line select-none">
        {/* 右上角实时 RK4 阻尼波形微章 */}
        <div className="glass-panel pointer-events-none absolute right-3 top-3 z-10 flex items-center gap-2 rounded-[10px] px-2.5 py-1.5">
          <SpringCurveSvg
            stiffness={meta.stiffness}
            damping={meta.damping}
            mass={meta.mass}
            className="h-[24px] w-[64px]"
          />
        </div>

        {/* 左上角实时位移读数 */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 min-w-[118px] rounded-full border border-line bg-surface/80 px-2.5 py-1 text-center font-mono text-[10.5px] text-ink3 tabular-nums backdrop-blur-sm">
          {delta.dragging
            ? `Δx ${delta.x >= 0 ? "+" : ""}${delta.x}  Δy ${delta.y >= 0 ? "+" : ""}${delta.y}`
            : "DRAG ORB"}
        </div>

        {/* SVG 同心标靶 + 弹性牵引矢量线 */}
        <svg
          viewBox="0 0 320 220"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <line x1="0" y1="110" x2="320" y2="110" stroke="var(--line)" strokeDasharray="3 4" />
          <line x1="160" y1="0" x2="160" y2="220" stroke="var(--line)" strokeDasharray="3 4" />
          <circle cx="160" cy="110" r="38" fill="none" stroke="var(--line)" />
          <circle cx="160" cy="110" r="76" fill="none" stroke="var(--line)" strokeDasharray="4 4" />
          <motion.line
            x1="160"
            y1="110"
            x2={lineX2}
            y2={lineY2}
            stroke="var(--accent-fill)"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle cx="160" cy="110" r="3" fill="var(--accent-fill)" />
        </svg>

        {/* 可拖拽物理发光球 */}
        <motion.div
          style={{ x, y }}
          drag={!reduced}
          dragSnapToOrigin
          dragElastic={0.42}
          dragConstraints={{ left: -115, right: 115, top: -68, bottom: 68 }}
          dragTransition={{ bounceStiffness: meta.stiffness, bounceDamping: meta.damping }}
          whileHover={reduced ? undefined : { scale: 1.06 }}
          whileDrag={reduced ? undefined : { scale: 1.12 }}
          whileTap={reduced ? undefined : { scale: 0.96 }}
          transition={springs[preset]}
          onDrag={(_, info) => {
            setDelta({
              x: Math.round(info.offset.x),
              y: Math.round(info.offset.y),
              dragging: true,
            });
          }}
          onDragEnd={() => {
            setDelta({ x: 0, y: 0, dragging: false });
          }}
          onDoubleClick={handleLaunch}
          className="spring-puck relative z-20 flex h-[64px] w-[64px] cursor-grab items-center justify-center rounded-full active:cursor-grabbing"
          title="拖拽后松手感受真实弹簧回弹（双击也可弹射）"
        >
          <span className="pointer-events-none h-7 w-7 rounded-full border border-white/35 bg-white/15 backdrop-blur-xs" />
        </motion.div>
      </div>

      {/* 底部 4 档弹簧切换 */}
      <div className="flex justify-center">
        <Segmented<SpringPreset>
          size="sm"
          value={preset}
          onChange={setPreset}
          options={[
            { value: "tactile", label: "tactile" },
            { value: "smooth", label: "smooth" },
            { value: "gentle", label: "gentle" },
            { value: "bouncy", label: "bouncy" },
          ]}
        />
      </div>
    </div>
  );
}
