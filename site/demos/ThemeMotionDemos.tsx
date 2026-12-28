// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";
import { motion } from "motion/react";
import {
  AccentPicker,
  AnimatedNumber,
  Button,
  GlowFrame,
  Magnetic,
  MorphPill,
  Reveal,
  Select,
  SpotlightCard,
  StreamingText,
  springs,
  useTheme,
  type IconWeight,
} from "../../src";
import { DemoSection } from "./DemoSection";

export function ThemeDemo() {
  const { iconWeight, setIconWeight } = useTheme();
  return (
    <div className="space-y-4">
      <DemoSection title="强调色预设与全局图标字重">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <AccentPicker showLabels />
          <Select<IconWeight>
            size="sm"
            value={iconWeight}
            onChange={setIconWeight}
            options={[
              { value: "regular", label: "regular" },
              { value: "duotone", label: "duotone" },
              { value: "bold", label: "bold" },
              { value: "light", label: "light" },
              { value: "fill", label: "fill" },
            ]}
          />
        </div>
      </DemoSection>

      <DemoSection title="局部 data-accent 独立作用域">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(["cobalt", "emerald", "violet"] as const).map((a) => (
            <div key={a} data-accent={a} className="rounded-[10px] border border-accent-line/60 bg-accent-soft p-3.5">
              <div className="font-mono text-[11px] font-semibold text-accent">data-accent=&quot;{a}&quot;</div>
              <div className="mt-2">
                <Button variant="primary" size="xs">局部按钮</Button>
              </div>
            </div>
          ))}
        </div>
      </DemoSection>
    </div>
  );
}

export function MotionDemo() {
  const [count, setCount] = useState(1284);
  const [active, setActive] = useState(true);

  return (
    <div className="space-y-4">
      <DemoSection title="数字滚动、形态胶囊与流光容器">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button size="xs" variant="secondary" onClick={() => setCount(Math.round(500 + Math.random() * 4000))}>
            更新数值
          </Button>
          <Button size="xs" variant="secondary" onClick={() => setActive((v) => !v)}>
            流光：{active ? "开" : "关"}
          </Button>
          <MorphPill
            stateKey={active ? "on" : "off"}
            tone={active ? "good" : "neutral"}
            icon="checkCircle"
            label={active ? "已连接" : "待机"}
          />
        </div>
        <GlowFrame active={active} radius={14} innerClassName="rounded-[13px] bg-surface p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Reveal>
              <SpotlightCard className="p-4">
                <div className="text-[11.5px] text-ink3">AnimatedNumber</div>
                <div className="mt-1 font-mono text-[26px] font-bold text-ink">
                  <AnimatedNumber value={count} />
                </div>
                <div className="mt-3">
                  <Magnetic>
                    <Button size="xs" variant="primary">磁吸按钮</Button>
                  </Magnetic>
                </div>
              </SpotlightCard>
            </Reveal>
            <div className="flex flex-col justify-center rounded-[10px] border border-line bg-well/40 p-4 text-[13px] text-ink">
              <StreamingText text="所有动效遵循统一的阻尼弹簧参数，并自动响应系统减少动效偏好。" active speedMs={28} />
            </div>
          </div>
        </GlowFrame>
      </DemoSection>
    </div>
  );
}

export function HooksDemo() {
  const [nudge, setNudge] = useState(false);
  return (
    <DemoSection title="6 条统一弹簧预设（springs）">
      <div className="mb-3">
        <Button size="xs" variant="secondary" icon="refresh" onClick={() => setNudge((v) => !v)}>
          {nudge ? "复位" : "发射对比"}
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {(["tactile", "snappy", "smooth", "popover", "gentle", "bouncy"] as const).map((key) => (
          <div key={key} className="rounded-[10px] border border-line bg-well/40 p-3">
            <div className="mb-2 font-mono text-[11px] text-ink2">springs.{key}</div>
            <div className="h-3 overflow-hidden rounded-full bg-surface p-0.5">
              <motion.div
                animate={{ x: nudge ? "185%" : "0%" }}
                transition={springs[key]}
                className="h-2 w-8 rounded-full bg-accent-fill"
              />
            </div>
          </div>
        ))}
      </div>
    </DemoSection>
  );
}
