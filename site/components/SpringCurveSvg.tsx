// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo } from "react";

interface SpringCurveSvgProps {
  stiffness: number;
  damping: number;
  mass: number;
  className?: string;
}

/**
 * 纯数学阻尼谐振子（RK4 数值积分）波形曲线，
 * 真实渲染不同 stiffness / damping / mass 的回弹超调与收敛速度。
 */
export function SpringCurveSvg({
  stiffness,
  damping,
  mass,
  className,
}: SpringCurveSvgProps) {
  const { linePath, areaPath, targetY } = useMemo(() => {
    const width = 128;
    const height = 40;
    const padX = 4;
    const padTop = 8;
    const padBottom = 6;
    const usableW = width - padX * 2;
    const usableH = height - padTop - padBottom;

    // 模拟 0 -> 1 阶跃响应（时长 0.9s）
    const totalTime = 0.9;
    const dt = 0.004;
    let x = 0;
    let v = 0;
    const accel = (pos: number, vel: number) =>
      (-stiffness * (pos - 1) - damping * vel) / Math.max(0.1, mass);

    const samples: number[] = [0];
    const steps = Math.floor(totalTime / dt);
    for (let i = 0; i < steps; i++) {
      const k1x = v;
      const k1v = accel(x, v);

      const k2x = v + 0.5 * dt * k1v;
      const k2v = accel(x + 0.5 * dt * k1x, v + 0.5 * dt * k1v);

      const k3x = v + 0.5 * dt * k2v;
      const k3v = accel(x + 0.5 * dt * k2x, v + 0.5 * dt * k2v);

      const k4x = v + dt * k3v;
      const k4v = accel(x + dt * k3x, v + dt * k3v);

      x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
      v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);

      if (i % 4 === 0) samples.push(x);
    }

    const maxVal = Math.max(1.22, ...samples);
    const toY = (val: number) =>
      padTop + usableH - (val / maxVal) * usableH;

    const pts = samples.map((val, i) => {
      const px = padX + (i / (samples.length - 1)) * usableW;
      const py = toY(val);
      return [px, py] as const;
    });

    const line = pts
      .map(([px, py], i) => `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`)
      .join(" ");
    const baseY = toY(0).toFixed(1);
    const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${baseY} L${pts[0][0].toFixed(1)},${baseY} Z`;

    return { linePath: line, areaPath: area, targetY: toY(1) };
  }, [stiffness, damping, mass]);

  return (
    <svg
      viewBox="0 0 128 40"
      className={className}
      role="img"
      aria-label={`弹簧曲线 stiffness ${stiffness}, damping ${damping}, mass ${mass}`}
    >
      {/* 目标稳态基准线 (y = 1.0) */}
      <line
        x1={4}
        x2={124}
        y1={targetY}
        y2={targetY}
        stroke="var(--line-strong)"
        strokeWidth="1"
        strokeDasharray="2.5 2.5"
      />
      {/* 填充面积 */}
      <path d={areaPath} fill="var(--accent-soft)" />
      {/* 真实阻尼响应曲线 */}
      <path
        d={linePath}
        fill="none"
        stroke="var(--accent-fill)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
