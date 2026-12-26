// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo } from "react";

import {
  IconButton,
  ReasoningPicker,
  Select,
  cx,
  type ReasoningOption,
  type SelectGroup,
} from "../../src";
import {
  MIMI_ENGINES,
  MIMI_THINKING_LEVELS,
  type LocalModelItem,
  type ThinkingLevel,
} from "./studioData";

export function ModelThinkingBar({
  models,
  selectedModel,
  onSelectModel,
  thinking,
  onThinkingChange,
  onOpenParams,
  size = "md",
  className,
}: {
  models: LocalModelItem[];
  selectedModel: string;
  onSelectModel: (model: LocalModelItem) => void;
  thinking: ThinkingLevel;
  onThinkingChange: (level: ThinkingLevel) => void;
  onOpenParams?: () => void;
  /** sm=28px / md=30px，与 Composer 工具栏 AttachButton / ReasoningPicker / SendButton 严格等高。 */
  size?: "sm" | "md";
  className?: string;
}) {
  const modelGroups = useMemo<SelectGroup[]>(
    () =>
      MIMI_ENGINES.map((engine) => ({
        key: engine.id,
        label: (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-[2px]"
              style={{ background: engine.accent }}
            />
            {engine.name}
          </span>
        ),
        options: models
          .filter((m) => m.engineId === engine.id && m.status !== "available")
          .map((m) => ({
            value: m.id,
            label: m.name,
            meta: `${m.quant}${m.status === "loaded" ? " · 常驻" : ""}`,
          })),
      })).filter((group) => group.options.length > 0),
    [models],
  );

  const reasoningOptions = useMemo<Array<ReasoningOption<ThinkingLevel>>>(
    () =>
      MIMI_THINKING_LEVELS.map((lv) => ({
        value: lv.id,
        label: lv.label,
        description: lv.description,
        level: lv.level,
      })),
    [],
  );

  return (
    <div className={cx("inline-flex min-w-0 items-center gap-1", className)}>
      <Select
        value={selectedModel}
        groups={modelGroups}
        onChange={(id) => {
          const next = models.find((m) => m.id === id);
          if (next) onSelectModel(next);
        }}
        icon="models"
        size={size === "sm" ? "xs" : "sm"}
        direction="up"
        align="right"
        menuWidth={264}
        className={size === "sm" ? "w-[182px]" : "w-[210px]"}
      />
      {onOpenParams ? (
        <IconButton
          size={size === "sm" ? "iconSm" : "iconMd"}
          variant="ghost"
          icon="sliders"
          label="生成参数"
          onClick={onOpenParams}
        />
      ) : null}
      <ReasoningPicker
        value={thinking}
        options={reasoningOptions}
        onChange={onThinkingChange}
        direction="up"
        align="right"
        size={size}
      />
    </div>
  );
}