// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Button,
  Icon,
  IconButton,
  ModelTrigger,
  Popover,
  ReasoningPicker,
  SearchInput,
  SwitcherList,
  cx,
  useClickOutside,
  useOverlayEscape,
  type ReasoningOption,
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
  onGoModels,
  status = "ready",
  size = "md",
  className,
}: {
  models: LocalModelItem[];
  selectedModel: string;
  onSelectModel: (model: LocalModelItem) => void;
  thinking: ThinkingLevel;
  onThinkingChange: (level: ThinkingLevel) => void;
  onOpenParams?: () => void;
  onGoModels?: () => void;
  status?: "ready" | "loading" | "offline";
  size?: "sm" | "md";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const close = useCallback(() => setOpen(false), []);
  const ref = useClickOutside<HTMLDivElement>(close);
  useOverlayEscape(open, close);

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  const currentModel = useMemo(
    () => models.find((m) => m.id === selectedModel) ?? models[0],
    [models, selectedModel],
  );

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return MIMI_ENGINES.map((engine) => {
      const rows = models
        .filter((m) => m.engineId === engine.id && m.status !== "available")
        .filter(
          (m) =>
            !needle ||
            m.name.toLowerCase().includes(needle) ||
            engine.name.toLowerCase().includes(needle) ||
            m.family.toLowerCase().includes(needle),
        )
        .map((m) => ({
          key: `${engine.id}:${m.id}`,
          label: m.name,
          meta: (
            <span className="font-mono text-[10px] text-ink3 shrink-0">
              {m.quant}
              {m.status === "loaded" ? " · 常驻" : ""}
            </span>
          ),
          selected: m.id === currentModel?.id,
          onSelect: () => {
            onSelectModel(m);
            close();
          },
        }));
      return {
        key: engine.id,
        icon: (
          <span
            className="inline-block h-2.5 w-2.5 rounded-[3px]"
            style={{ background: engine.accent }}
          />
        ),
        name: engine.name,
        badge: currentModel?.engineId === engine.id ? "当前" : undefined,
        rows,
      };
    }).filter((g) => g.rows.length > 0);
  }, [models, query, currentModel, onSelectModel, close]);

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
    <div className={cx("inline-flex min-w-0 items-center gap-1.5", className)}>
      <div ref={ref} className="relative inline-flex min-w-0">
        <ModelTrigger
          name={currentModel?.name ?? "选择模型"}
          badge={currentModel?.quant}
          status={status}
          open={open}
          size={size}
          maxWidth={size === "sm" ? 185 : 210}
          onClick={() => setOpen((v) => !v)}
        />
        <Popover
          open={open}
          direction="up"
          className="absolute bottom-[calc(100%+8px)] right-0 z-50 w-[312px] p-1.5"
        >
          <div className="mb-1.5 flex items-center gap-1.5 px-0.5">
            <SearchInput
              size="sm"
              autoFocus
              value={query}
              onChange={setQuery}
              placeholder="搜索本地权重…"
              clearLabel="清空搜索"
              containerClassName="min-w-0 flex-1"
            />
            {onOpenParams ? (
              <IconButton
                size="iconSm"
                variant="ghost"
                icon="sliders"
                label="生成参数"
                onClick={() => {
                  close();
                  onOpenParams();
                }}
              />
            ) : null}
          </div>
          <SwitcherList
            label="切换模型"
            groups={groups}
            empty={
              <div className="flex min-h-[110px] flex-col items-center justify-center gap-1.5 px-4 py-5 text-center">
                <Icon name="models" size={18} className="text-ink3" />
                <div className="text-[12px] font-medium text-ink2">没有匹配的本地模型</div>
                {onGoModels ? (
                  <Button
                    size="xs"
                    variant="soft"
                    className="mt-1"
                    onClick={() => {
                      close();
                      onGoModels();
                    }}
                  >
                    去下载模型
                  </Button>
                ) : null}
              </div>
            }
          />
        </Popover>
      </div>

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
