// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";

import { useOverlayEscape } from "../../core/hooks";
import { Icon, type IconName } from "../../core/icon";
import { springs } from "../../core/motion";
import { cx } from "../../core/utils";
import { Kbd } from "../primitives/Kbd";
import { Empty } from "./overlays";

export interface CommandItem {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  keywords?: readonly string[];
  icon?: IconName;
  shortcut?: string[];
  badge?: ReactNode;
  disabled?: boolean;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: readonly CommandItem[];
  query?: string;
  onQueryChange?: (query: string) => void;
  filter?: (item: CommandItem, query: string) => boolean;
  placeholder?: string;
  emptyText?: ReactNode;
  footer?: ReactNode;
  ariaLabel?: string;
  maxWidth?: number | string;
  className?: string;
}

function defaultFilter(item: CommandItem, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  if (item.title.toLowerCase().includes(q)) return true;
  if (item.subtitle?.toLowerCase().includes(q)) return true;
  if (item.group.toLowerCase().includes(q)) return true;
  if (item.keywords?.some((kw) => kw.toLowerCase().includes(q))) return true;
  return false;
}

function findFirstEnabled(list: readonly CommandItem[]): number {
  return list.findIndex((item) => !item.disabled);
}

function findNextEnabled(
  list: readonly CommandItem[],
  from: number,
  direction: 1 | -1,
): number {
  let idx = from + direction;
  while (idx >= 0 && idx < list.length) {
    if (!list[idx].disabled) return idx;
    idx += direction;
  }
  return from;
}

/**
 * 通用命令面板（⌘K）：支持受控/非受控搜索、分组列表、键盘上下跳过禁用项、IME 安全 Esc 关闭。
 */
export function CommandPalette({
  open,
  onClose,
  items,
  query,
  onQueryChange,
  filter,
  placeholder = "Search commands...",
  emptyText,
  footer,
  ariaLabel = "Command palette",
  maxWidth = 560,
  className,
}: CommandPaletteProps) {
  const [innerQuery, setInnerQuery] = useState("");
  const currentQuery = query ?? innerQuery;
  const setQuery = (next: string) => {
    if (query === undefined) setInnerQuery(next);
    onQueryChange?.(next);
  };

  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());
  const [activeIdx, setActiveIdx] = useState(0);

  useOverlayEscape(open, onClose, { preventDefault: true });

  const filteredItems = useMemo(() => {
    const matcher = filter ?? defaultFilter;
    return items.filter((item) => matcher(item, currentQuery));
  }, [items, currentQuery, filter]);

  const flatIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    filteredItems.forEach((item, idx) => map.set(item.id, idx));
    return map;
  }, [filteredItems]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of filteredItems) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  useEffect(() => {
    if (!open) return;
    if (query === undefined) setInnerQuery("");
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open, query]);

  useEffect(() => {
    setActiveIdx(findFirstEnabled(filteredItems));
  }, [open, currentQuery, items.length]);

  useEffect(() => {
    if (!open) return;
    const activeItem = filteredItems[activeIdx];
    if (!activeItem) return;
    itemRefs.current.get(activeItem.id)?.scrollIntoView({ block: "nearest" });
  }, [open, activeIdx, filteredItems]);

  const handleSelect = (item: CommandItem) => {
    if (item.disabled) return;
    item.onSelect();
    onClose();
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="glass-scrim fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={springs.popover}
            style={{ maxWidth }}
            className={cx(
              "w-full overflow-hidden rounded-[var(--radius-card)] border border-line-strong bg-surface",
              className,
            )}
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Icon
                name="search"
                size={15}
                weight="regular"
                className="shrink-0 text-ink3"
              />
              <input
                ref={inputRef}
                value={currentQuery}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return;
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setActiveIdx((idx) => findNextEnabled(filteredItems, idx, 1));
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setActiveIdx((idx) => findNextEnabled(filteredItems, idx, -1));
                  } else if (event.key === "Enter") {
                    const target = filteredItems[activeIdx];
                    if (target && !target.disabled) {
                      event.preventDefault();
                      handleSelect(target);
                    }
                  }
                }}
                placeholder={placeholder}
                className="w-full bg-transparent text-[13.5px] text-ink placeholder:text-ink3 focus:outline-none"
              />
              <Kbd size="xs">ESC</Kbd>
            </div>

            <div
              role="listbox"
              aria-label={ariaLabel}
              className="code-scroll max-h-[380px] overflow-y-auto p-1.5"
            >
              {filteredItems.length === 0 ? (
                <Empty
                  size="sm"
                  icon="search"
                  title={
                    emptyText ??
                    (currentQuery.trim()
                      ? `No results for "${currentQuery.trim()}"`
                      : "No commands available")
                  }
                />
              ) : (
                grouped.map(([group, groupItems]) => (
                  <div key={group} className="mb-1.5 last:mb-0">
                    <div className="px-2.5 pb-1 pt-2 text-[10.5px] font-medium text-ink3">
                      {group}
                    </div>
                    {groupItems.map((item) => {
                      const flatIndex = flatIndexMap.get(item.id) ?? -1;
                      const isActive = !item.disabled && flatIndex === activeIdx;
                      return (
                        <button
                          key={item.id}
                          ref={(node) => {
                            if (node) itemRefs.current.set(item.id, node);
                            else itemRefs.current.delete(item.id);
                          }}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          aria-disabled={item.disabled || undefined}
                          disabled={item.disabled}
                          onMouseEnter={() => {
                            if (!item.disabled) setActiveIdx(flatIndex);
                          }}
                          onClick={() => handleSelect(item)}
                          className={cx(
                            "flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left transition-colors outline-none",
                            item.disabled
                              ? "cursor-not-allowed opacity-45"
                              : "cursor-pointer",
                            isActive
                              ? "bg-accent-soft text-ink"
                              : !item.disabled
                                ? "text-ink2 hover:bg-well/70"
                                : "text-ink3",
                          )}
                        >
                          {item.icon ? (
                            <Icon
                              name={item.icon}
                              size={14}
                              weight="regular"
                              className={cx(
                                "shrink-0",
                                isActive ? "text-accent" : "text-ink3",
                              )}
                            />
                          ) : null}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12.5px] font-medium text-ink">
                              {item.title}
                            </span>
                            {item.subtitle ? (
                              <span className="block truncate text-[11px] text-ink3">
                                {item.subtitle}
                              </span>
                            ) : null}
                          </span>
                          {item.badge !== undefined ? (
                            <span className="shrink-0">{item.badge}</span>
                          ) : null}
                          {item.shortcut && item.shortcut.length > 0 ? (
                            <Kbd keys={item.shortcut} size="xs" />
                          ) : !item.badge ? (
                            <Icon
                              name="chevronRight"
                              size={12}
                              className="shrink-0 text-ink3"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {footer === null ? null : (
              <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[11px] text-ink3">
                {footer ?? (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Kbd size="xs">↑</Kbd>
                        <Kbd size="xs">↓</Kbd>
                        Navigate
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Kbd size="xs">↵</Kbd>
                        Select
                      </span>
                    </div>
                    <Kbd keys={["⌘", "K"]} size="xs" />
                  </>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
