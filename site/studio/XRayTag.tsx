// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { Icon, copyText, cx, toast } from "../../src";
import type { RoutePage } from "../router";

export function XRayTag({
  enabled,
  label,
  docId,
  aiPrompt,
  onNavigate,
  inside = false,
}: {
  enabled: boolean;
  label: string;
  docId: string;
  aiPrompt: string;
  onNavigate: (page: RoutePage, param?: string) => void;
  inside?: boolean;
}) {
  if (!enabled) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        void copyText(aiPrompt);
        toast({
          title: `已复制「${label}」AI Prompt`,
          description: "点击右侧按钮查看组件文档",
          tone: "info",
          icon: "info",
          action: {
            label: "查看文档",
            onClick: () => onNavigate("components", docId),
          },
        });
      }}
      title="点击复制该模块的 AI Prompt"
      className={cx("xray-badge", inside && "!top-2")}
    >
      <Icon name="code" size={10} />
      {label}
    </button>
  );
}
