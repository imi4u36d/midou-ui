// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useId, type SVGProps } from "react";

import {
  ICON_FILLED_GLYPHS,
  ICON_GLYPHS,
  ICON_MASKED_FILLED_GLYPHS,
  type IconName,
} from "./icon-glyphs";
import { useTheme, type IconWeight } from "./theme";

export type { IconName, IconWeight };

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
  /** 图标视觉字重，默认读取 MidouProvider 的 iconWeight（"duotone"）。 */
  weight?: IconWeight;
  /** 向下兼容：未显式传入 weight 时，>= 2.1 自动映射为 "bold"。 */
  strokeWidth?: number;
}

function strokeWidthFor(weight: IconWeight, size: number): number {
  if (weight === "thin") return 1.15;
  if (weight === "light") return 1.4;
  if (weight === "bold") return 2.0;
  if (weight === "fill") return 1.9;
  // regular / duotone 均走干净纯线性（duotone 不再垫半透明灰底），
  // 极小字号略加线宽保证视网膜与非视网膜屏清晰度。
  return size <= 12 ? 1.75 : 1.65;
}

/** 全部内置语义图标名称（与 IconName 类型严格同步）。 */
export const ICON_NAMES = Object.keys(ICON_GLYPHS) as readonly IconName[];

export function Icon({
  name,
  size = 16,
  weight,
  strokeWidth,
  className,
  ...rest
}: IconProps) {
  const { iconWeight } = useTheme();
  const maskId = `midou-icon-mask-${useId().replace(/:/g, "")}`;
  const baseWeight: IconWeight =
    weight ??
    (strokeWidth !== undefined && strokeWidth >= 2.1 ? "bold" : iconWeight);
  const glyph =
    (baseWeight === "fill" ? ICON_MASKED_FILLED_GLYPHS[name]?.(maskId) : undefined) ??
    (baseWeight === "fill" ? ICON_FILLED_GLYPHS[name] : undefined) ??
    ICON_GLYPHS[name];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidthFor(baseWeight, size)}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {glyph}
    </svg>
  );
}
