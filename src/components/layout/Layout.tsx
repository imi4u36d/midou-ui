// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";

import { Icon, type IconName } from "../../core/icon";
import { springs } from "../../core/motion";
import { cx } from "../../core/utils";
import type { Tone } from "../data-display/display";
import { Tooltip } from "../overlays/overlays";

/**
 * 分隔线：支持水平 / 垂直，以及带居中说明标签的水平分隔线。
 */
export function Divider({
  orientation = "horizontal",
  variant = "solid",
  label,
  labelAlign = "center",
  className,
}: {
  orientation?: "horizontal" | "vertical";
  variant?: "solid" | "dashed";
  label?: ReactNode;
  labelAlign?: "left" | "center" | "right";
  className?: string;
}) {
  const isDashed = variant === "dashed";

  if (orientation === "vertical") {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        className={cx(
          "inline-block h-4 shrink-0",
          isDashed ? "border-l border-dashed border-line-strong/80" : "w-px bg-line-strong/80",
          className,
        )}
      />
    );
  }

  if (label) {
    const lineCls = isDashed ? "border-t border-dashed border-line" : "h-px bg-line";
    return (
      <div
        role="separator"
        aria-orientation="horizontal"
        className={cx("flex items-center gap-3 text-[11px] font-medium text-ink3", className)}
      >
        {labelAlign !== "left" ? (
          <span className={cx(lineCls, labelAlign === "right" ? "flex-1" : "flex-1")} />
        ) : (
          <span className={cx(lineCls, "w-4 shrink-0")} />
        )}
        <span className="shrink-0">{label}</span>
        {labelAlign !== "right" ? (
          <span className={cx(lineCls, "flex-1")} />
        ) : (
          <span className={cx(lineCls, "w-4 shrink-0")} />
        )}
      </div>
    );
  }

  return (
    <hr
      role="separator"
      className={cx(
        "w-full border-0",
        isDashed ? "border-t border-dashed border-line" : "h-px bg-line",
        className,
      )}
    />
  );
}

/**
 * 桌面工具栏：三段式对齐（left / center / right），可选吸顶与毛砂玻璃质感。
 */
export function Toolbar({
  left,
  center,
  right,
  sticky,
  glass,
  maxWidth,
  height = 48,
  surface = "surface",
  className,
}: {
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
  sticky?: boolean;
  glass?: boolean;
  maxWidth?: number | string;
  height?: number;
  surface?: "surface" | "canvas";
  className?: string;
}) {
  const slots = (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-2">{left}</div>
      {center ? (
        <div className="flex shrink-0 items-center justify-center gap-2">{center}</div>
      ) : null}
      <div
        className={cx(
          "flex items-center justify-end gap-2",
          center ? "min-w-0 flex-1" : "shrink-0",
        )}
      >
        {right}
      </div>
    </>
  );

  return (
    <header
      style={{ height }}
      className={cx(
        "shrink-0 border-b border-line",
        maxWidth === undefined && "flex items-center justify-between gap-3 px-4",
        sticky && "sticky top-0 z-20",
        glass
          ? "bg-[color-mix(in_oklab,var(--canvas)_84%,transparent)] backdrop-blur-lg"
          : surface === "canvas"
            ? "bg-canvas"
            : "bg-surface",
        className,
      )}
    >
      {maxWidth !== undefined ? (
        <div
          className="mx-auto flex h-full w-full items-center justify-between gap-3 px-4 sm:px-6"
          style={{ maxWidth }}
        >
          {slots}
        </div>
      ) : (
        slots
      )}
    </header>
  );
}

const gridGap: Record<"sm" | "md" | "lg", string> = {
  sm: "gap-2.5",
  md: "gap-3.5",
  lg: "gap-5",
};

/**
 * 响应式网格容器：使用内联 gridTemplateColumns，避免 Tailwind source(none) 下动态类名丢失。
 */
export function Grid({
  cols = 2,
  minItemWidth = 220,
  gap = "md",
  className,
  style,
  children,
}: {
  cols?: 1 | 2 | 3 | 4 | "auto";
  minItemWidth?: number;
  gap?: "sm" | "md" | "lg";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const template =
    cols === "auto"
      ? `repeat(auto-fill, minmax(min(100%, ${minItemWidth}px), 1fr))`
      : `repeat(${cols}, minmax(0, 1fr))`;

  return (
    <div
      className={cx("grid w-full", gridGap[gap], className)}
      style={{ gridTemplateColumns: template, ...style }}
    >
      {children}
    </div>
  );
}

export function GridItem({
  colSpan = 1,
  className,
  style,
  children,
}: {
  colSpan?: 1 | 2 | 3 | 4 | "full";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const spanValue = colSpan === "full" ? "1 / -1" : `span ${colSpan} / span ${colSpan}`;
  return (
    <div
      className={cx("min-w-0", className)}
      style={{ gridColumn: spanValue, ...style }}
    >
      {children}
    </div>
  );
}

export interface SidebarNavItem {
  key: string;
  label: ReactNode;
  meta?: ReactNode;
  icon?: IconName;
  badge?: ReactNode;
  dotTone?: Tone;
  disabled?: boolean;
}

export interface SidebarNavGroup {
  key: string;
  title?: ReactNode;
  items: SidebarNavItem[];
}

const navDotColor: Record<Tone, string> = {
  neutral: "bg-ink3",
  accent: "bg-accent-fill",
  good: "bg-good",
  bad: "bg-bad",
  warn: "bg-warn",
  info: "bg-info",
};

/**
 * 桌面侧边栏导航：共享 layoutId 弹簧选中态，折叠态自动居中图标并附右侧 Tooltip。
 */
export function SidebarNav({
  groups,
  value,
  onChange,
  collapsed = false,
  variant = "well",
  compact = false,
  header,
  footer,
  className,
}: {
  groups: SidebarNavGroup[];
  value: string;
  onChange: (key: string) => void;
  collapsed?: boolean;
  variant?: "well" | "transparent";
  compact?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const navId = useId();
  const isTransparent = variant === "transparent";

  return (
    <nav
      aria-label="Sidebar navigation"
      className={cx(
        "flex h-full w-full flex-col overflow-hidden",
        !isTransparent && "bg-well/45 dark:bg-black/15",
        className,
      )}
    >
      {header ? (
        <div className={cx("shrink-0 border-b border-line/70 py-3", collapsed ? "px-2" : "px-3")}>
          {header}
        </div>
      ) : null}

      <div
        className={cx(
          "min-h-0 flex-1 overflow-y-auto",
          isTransparent ? "py-1" : "px-2 py-2.5",
        )}
      >
        {groups.map((group, groupIdx) => (
          <div key={group.key} className={cx(groupIdx > 0 && (compact ? "mt-3.5" : "mt-4"))}>
            {group.title && !collapsed ? (
              <div className="mb-1 px-2 text-[10.5px] font-medium tracking-[0.04em] text-ink3">
                {group.title}
              </div>
            ) : null}
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = value === item.key;
                const button = (
                  <button
                    key={item.key}
                    type="button"
                    disabled={item.disabled}
                    aria-current={active ? "page" : undefined}
                    onClick={() => onChange(item.key)}
                    className={cx(
                      "relative flex w-full cursor-pointer items-center text-[12.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
                      compact ? "h-[30px] rounded-[7px]" : "h-[34px] rounded-[9px]",
                      collapsed
                        ? "justify-center px-0"
                        : compact
                          ? "gap-2 px-2.5"
                          : "gap-2.5 px-2.5",
                      active
                        ? "text-accent"
                        : item.disabled
                          ? "cursor-not-allowed text-ink3/45"
                          : "text-ink2 hover:bg-[color-mix(in_oklab,var(--ink)_5.5%,transparent)] hover:text-ink",
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId={`${navId}-active`}
                        transition={springs.smooth}
                        aria-hidden="true"
                        className={cx(
                          "pointer-events-none absolute inset-0 border border-accent-line/50 bg-accent-soft",
                          compact ? "rounded-[7px]" : "rounded-[9px]",
                        )}
                      />
                    ) : null}
                    {item.icon || (item.dotTone && collapsed) ? (
                      <span className="relative z-10 inline-flex shrink-0 items-center justify-center">
                        {item.icon ? <Icon name={item.icon} size={compact ? 14 : 17} /> : null}
                        {item.dotTone && collapsed ? (
                          <span
                            className={cx(
                              "absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full",
                              navDotColor[item.dotTone],
                            )}
                          />
                        ) : null}
                      </span>
                    ) : null}
                    {!collapsed ? (
                      <>
                        <span
                          className={cx(
                            "relative z-10 text-left",
                            item.meta !== undefined ? "shrink-0" : "min-w-0 flex-1 truncate",
                          )}
                        >
                          {item.label}
                        </span>
                        {item.meta !== undefined ? (
                          <span className="relative z-10 ml-auto min-w-0 truncate text-right text-[10.5px] font-normal text-ink3">
                            {item.meta}
                          </span>
                        ) : null}
                        {item.dotTone ? (
                          <span
                            className={cx(
                              "relative z-10 h-1.5 w-1.5 shrink-0 rounded-full",
                              navDotColor[item.dotTone],
                            )}
                          />
                        ) : null}
                        {item.badge !== undefined ? (
                          <span
                            className={cx(
                              "num relative z-10 shrink-0 rounded-full px-1.5 py-[1px] text-[10px] font-medium",
                              active
                                ? "bg-surface/80 text-accent"
                                : "bg-well text-ink3",
                            )}
                          >
                            {item.badge}
                          </span>
                        ) : null}
                      </>
                    ) : null}
                  </button>
                );

                return collapsed ? (
                  <Tooltip
                    key={item.key}
                    content={item.label}
                    side="right"
                    className="w-full"
                  >
                    {button}
                  </Tooltip>
                ) : (
                  button
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {footer ? (
        <div className={cx("shrink-0 border-t border-line/70 py-2.5", collapsed ? "px-2" : "px-3")}>
          {footer}
        </div>
      ) : null}
    </nav>
  );
}

/**
 * 桌面级三栏工作台骨架：可折叠左侧边栏 + 顶部工具栏 + 主工作区 + 可折叠右侧检查器。
 */
export function AppShell({
  sidebar,
  sidebarWidth = 220,
  collapsedSidebarWidth = 60,
  sidebarCollapsed = false,
  header,
  inspector,
  inspectorOpen = false,
  inspectorWidth = 270,
  children,
  className,
  style,
}: {
  sidebar?: ReactNode;
  sidebarWidth?: number;
  collapsedSidebarWidth?: number;
  sidebarCollapsed?: boolean;
  header?: ReactNode;
  inspector?: ReactNode;
  inspectorOpen?: boolean;
  inspectorWidth?: number;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cx(
        "flex h-full w-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-canvas",
        className,
      )}
      style={style}
    >
      {sidebar ? (
        <motion.aside
          initial={false}
          animate={{ width: sidebarCollapsed ? collapsedSidebarWidth : sidebarWidth }}
          transition={springs.smooth}
          className="h-full shrink-0 overflow-hidden border-r border-line"
        >
          {sidebar}
        </motion.aside>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {header}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div className="min-w-0 flex-1 overflow-auto">{children}</div>
          <AnimatePresence initial={false}>
            {inspector && inspectorOpen ? (
              <motion.aside
                key="inspector"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: inspectorWidth, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={springs.smooth}
                className="h-full shrink-0 overflow-hidden border-l border-line bg-surface"
              >
                <div className="h-full overflow-auto" style={{ width: inspectorWidth }}>
                  {inspector}
                </div>
              </motion.aside>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/**
 * 可拖拽双栏分割面板：支持水平 / 垂直方向，双击分隔条重置比例。
 */
export function SplitPane({
  direction = "horizontal",
  defaultRatio = 0.56,
  minRatio = 0.25,
  maxRatio = 0.78,
  primary,
  secondary,
  className,
}: {
  direction?: "horizontal" | "vertical";
  defaultRatio?: number;
  minRatio?: number;
  maxRatio?: number;
  primary: ReactNode;
  secondary: ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [ratio, setRatio] = useState(defaultRatio);
  const [dragging, setDragging] = useState(false);

  const isHorizontal = direction === "horizontal";

  const updateRatioFromEvent = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const raw = isHorizontal
      ? (event.clientX - rect.left) / (rect.width || 1)
      : (event.clientY - rect.top) / (rect.height || 1);
    setRatio(Math.min(maxRatio, Math.max(minRatio, raw)));
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    updateRatioFromEvent(event);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateRatioFromEvent(event);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  };

  return (
    <div
      ref={containerRef}
      className={cx(
        "flex h-full w-full overflow-hidden",
        isHorizontal ? "flex-row" : "flex-col",
        className,
      )}
    >
      <div
        className="min-h-0 min-w-0 overflow-auto"
        style={{ flexBasis: `${(ratio * 100).toFixed(2)}%`, flexShrink: 0, flexGrow: 0 }}
      >
        {primary}
      </div>
      <div
        role="separator"
        aria-orientation={isHorizontal ? "vertical" : "horizontal"}
        title="拖拽调整比例，双击重置"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => setRatio(defaultRatio)}
        className={cx(
          "group relative z-10 flex shrink-0 items-center justify-center touch-none select-none",
          isHorizontal ? "w-[9px] cursor-col-resize" : "h-[9px] cursor-row-resize",
        )}
      >
        <span
          className={cx(
            "rounded-full transition-[background-color,transform] duration-150",
            isHorizontal ? "h-full w-px" : "h-px w-full",
            dragging
              ? "bg-accent-fill"
              : "bg-line group-hover:bg-accent-line",
          )}
        />
        <span
          aria-hidden="true"
          className={cx(
            "pointer-events-none absolute rounded-full transition-[opacity,background-color,transform] duration-150",
            isHorizontal ? "h-8 w-[3px]" : "h-[3px] w-8",
            dragging
              ? "bg-accent-fill opacity-100 scale-110"
              : "bg-accent-line opacity-0 group-hover:opacity-100",
          )}
        />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{secondary}</div>
    </div>
  );
}
