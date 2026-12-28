// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion } from "motion/react";

import { Icon, type IconName } from "../../core/icon";
import { springs } from "../../core/motion";
import { cx, isNestedInteractive, isReducedMotion } from "../../core/utils";

export type Tone = "neutral" | "accent" | "good" | "bad" | "warn" | "info";

const toneClasses: Record<Tone, string> = {
  neutral: "bg-well text-ink2 border-line",
  accent: "bg-accent-soft text-accent border-accent-line/75",
  good:
    "bg-[color-mix(in_oklab,var(--good)_11%,transparent)] text-good border-[color-mix(in_oklab,var(--good)_24%,transparent)]",
  bad:
    "bg-[color-mix(in_oklab,var(--bad)_10%,transparent)] text-bad border-[color-mix(in_oklab,var(--bad)_24%,transparent)]",
  warn:
    "bg-[color-mix(in_oklab,var(--warn)_12%,transparent)] text-warn border-[color-mix(in_oklab,var(--warn)_24%,transparent)]",
  info:
    "bg-[color-mix(in_oklab,var(--info)_10%,transparent)] text-info border-[color-mix(in_oklab,var(--info)_24%,transparent)]",
};

export function Pill({
  children,
  tone = "neutral",
  size = "md",
  icon,
  dot,
  pulse,
  onRemove,
  removeLabel = "Remove",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  size?: "sm" | "md";
  icon?: IconName;
  dot?: boolean;
  /** 为 dot 添加柔和呼吸波纹（如正在运行的本地引擎）。 */
  pulse?: boolean;
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
}) {
  const isSm = size === "sm";
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full border font-medium whitespace-nowrap transition-colors duration-200",
        isSm ? "h-[20px] gap-1 px-2 text-[10.5px]" : "h-[22px] gap-1.5 px-2.5 text-[11px]",
        onRemove && (isSm ? "pr-1" : "pr-1.5"),
        toneClasses[tone],
        className,
      )}
    >
      {dot ? (
        pulse ? (
          <PulseDot color="currentColor" size={isSm ? 5 : 6} active />
        ) : (
          <span className={cx("shrink-0 rounded-full bg-current", isSm ? "h-1 w-1" : "h-1.5 w-1.5")} />
        )
      ) : null}
      {icon ? <Icon name={icon} size={isSm ? 11 : 12} className="shrink-0" /> : null}
      {children}
      {onRemove ? (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          className="inline-flex h-3.5 w-3.5 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-70 transition-opacity hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/15"
        >
          <Icon name="close" size={9} strokeWidth={2.2} />
        </button>
      ) : null}
    </span>
  );
}

export function Tag({
  children,
  tone = "neutral",
  size = "sm",
  icon,
  onClick,
  onRemove,
  removeLabel = "Remove",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  size?: "sm" | "md";
  icon?: IconName;
  onClick?: () => void;
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
}) {
  const isMd = size === "md";
  const baseClasses = cx(
    "inline-flex items-center rounded-[5px] border font-mono whitespace-nowrap transition-colors",
    isMd ? "h-[24px] gap-1.5 px-2 text-[11.5px]" : "h-[20px] gap-1 px-1.5 text-[11px]",
    onRemove && "pr-1",
    tone === "neutral" ? "border-line/70 bg-well text-ink2" : toneClasses[tone],
  );
  const body = (
    <>
      {icon ? <Icon name={icon} size={isMd ? 12 : 11} className="shrink-0" /> : null}
      {children}
    </>
  );

  if (onClick && !onRemove) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cx(
          baseClasses,
          "cursor-pointer outline-none hover:border-accent-line hover:text-accent focus-visible:ring-2 focus-visible:ring-accent-ring",
          className,
        )}
      >
        {body}
      </button>
    );
  }

  return (
    <span className={cx(baseClasses, className)}>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="inline-flex cursor-pointer items-center gap-1 rounded-[3px] outline-none transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent-ring"
        >
          {body}
        </button>
      ) : (
        body
      )}
      {onRemove ? (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          className="inline-flex h-3.5 w-3.5 shrink-0 cursor-pointer items-center justify-center rounded-[3px] opacity-70 transition-opacity hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/15"
        >
          <Icon name="close" size={9} strokeWidth={2.2} />
        </button>
      ) : null}
    </span>
  );
}

export function Metric({
  label,
  value,
  unit,
  delta,
  deltaTone = "good",
  live,
  sparkline,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  delta?: ReactNode;
  deltaTone?: "good" | "bad" | "neutral";
  live?: boolean;
  sparkline?: ReactNode;
  className?: string;
}) {
  const dim = value === "—" || value === null || value === undefined;
  return (
    <div className={cx("flex h-full min-w-0 flex-col items-start", className)}>
      <div className="flex w-full items-center gap-1.5">
        {live ? <PulseDot size={5.5} color="var(--accent-fill)" active /> : null}
        <span className="truncate text-[12px] font-medium text-ink3">{label}</span>
        {delta ? (
          <span
            className={cx(
              "num ml-auto shrink-0 rounded-full px-1.5 py-[1px] text-[10.5px] font-medium",
              deltaTone === "good"
                ? "bg-[color-mix(in_oklab,var(--good)_12%,transparent)] text-good"
                : deltaTone === "bad"
                  ? "bg-[color-mix(in_oklab,var(--bad)_12%,transparent)] text-bad"
                  : "bg-well text-ink3",
            )}
          >
            {delta}
          </span>
        ) : null}
      </div>
      <div className="mt-1.5 flex w-full min-w-0 flex-wrap items-end justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 items-baseline gap-1.5">
          <span
            className={cx(
              "num truncate text-[26px] leading-none font-bold tracking-[-0.03em]",
              dim ? "text-ink3/55" : "text-ink",
            )}
          >
            {value}
          </span>
          {unit ? (
            <span className="shrink-0 text-[12px] font-medium text-ink3">{unit}</span>
          ) : null}
        </div>
        {sparkline ? <div className="max-w-full shrink-0 overflow-hidden pb-0.5">{sparkline}</div> : null}
      </div>
    </div>
  );
}

const progressTones: Record<"accent" | "good" | "warn" | "bad", string> = {
  accent: "bg-accent-fill",
  good: "bg-good",
  warn: "bg-warn",
  bad: "bg-bad",
};

const progressHeights: Record<"sm" | "md" | "lg", string> = {
  sm: "h-[4px]",
  md: "h-[6px]",
  lg: "h-[10px]",
};

export function Progress({
  value,
  max,
  size = "md",
  tone = "accent",
  label,
  showValue,
  animated,
  indeterminate,
  className,
}: {
  value: number;
  /** 显式传入最大值时按 value / max 计算；未传入时兼容 0–1 小数与 >1 百分比。 */
  max?: number;
  size?: "sm" | "md" | "lg";
  tone?: "accent" | "good" | "warn" | "bad";
  label?: ReactNode;
  showValue?: boolean;
  animated?: boolean;
  indeterminate?: boolean;
  className?: string;
}) {
  const rawPct = max !== undefined ? (value / (max || 1)) * 100 : value > 1 ? value : value * 100;
  const pct = Math.min(100, Math.max(0, rawPct));
  const sheen = animated ?? (!indeterminate && pct > 0 && pct < 100);
  const track = (
    <div
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cx(
        "relative w-full overflow-hidden rounded-full bg-well shadow-[var(--shadow-inset)]",
        progressHeights[size],
        !(label || showValue) && className,
      )}
    >
      {indeterminate ? (
        <div
          className={cx(
            "animate-indeterminate absolute inset-y-0 left-0 w-1/3 rounded-full",
            progressTones[tone],
          )}
        />
      ) : (
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={springs.smooth}
          className={cx(
            "relative h-full overflow-hidden rounded-full",
            progressTones[tone],
          )}
        >
          {sheen ? (
            <span
              aria-hidden="true"
              className="animate-progress-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            />
          ) : null}
        </motion.div>
      )}
    </div>
  );

  if (label || showValue) {
    return (
      <div className={cx("w-full space-y-1.5", className)}>
        <div className="flex items-center justify-between gap-2 text-[12px]">
          <span className="truncate font-medium text-ink2">{label}</span>
          {showValue && !indeterminate ? (
            <span className="num shrink-0 font-mono text-[11px] font-medium text-ink3">
              {Math.round(pct)}%
            </span>
          ) : null}
        </div>
        {track}
      </div>
    );
  }

  return track;
}

export function PulseDot({
  color = "var(--good)",
  size = 6,
  active = true,
  className,
}: {
  color?: string;
  size?: number;
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cx("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      {active ? (
        <span
          className="animate-pulse-ring absolute inset-0 rounded-full"
          style={{ backgroundColor: color }}
        />
      ) : null}
      <span
        className="relative rounded-full"
        style={{ width: size, height: size, backgroundColor: color }}
      />
    </span>
  );
}

export function SectionHeader({
  title,
  detail,
  icon,
  badge,
  size = "md",
  actions,
  className,
}: {
  title: ReactNode;
  detail?: ReactNode;
  icon?: IconName;
  badge?: ReactNode;
  size?: "sm" | "md";
  actions?: ReactNode;
  className?: string;
}) {
  const isSm = size === "sm";
  return (
    <div className={cx("mb-3 flex items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {icon ? (
            <Icon name={icon} size={isSm ? 14 : 16} className="shrink-0 text-accent" />
          ) : null}
          <h2
            className={cx(
              "font-semibold tracking-[-0.015em] text-ink",
              isSm ? "text-[13px]" : "text-[14.5px]",
            )}
          >
            {title}
          </h2>
          {badge !== undefined ? (
            <span className="num shrink-0 rounded-full bg-well px-1.5 py-[1px] font-mono text-[10px] font-medium text-ink3">
              {badge}
            </span>
          ) : null}
        </div>
        {detail ? (
          <p className={cx("mt-0.5 leading-[1.45] text-ink3", isSm ? "text-[11.5px]" : "text-[12px]")}>
            {detail}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-1.5">{actions}</div> : null}
    </div>
  );
}

export function Row({
  title,
  detail,
  icon,
  leading,
  children,
  interactive,
  onClick,
  disabled,
  className,
}: {
  title: ReactNode;
  detail?: ReactNode;
  icon?: IconName;
  leading?: ReactNode;
  children?: ReactNode;
  interactive?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const clickable = Boolean(onClick && !disabled);
  return (
    <div
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      aria-disabled={disabled || undefined}
      onClick={
        clickable
          ? (event) => {
              if (isNestedInteractive(event.target, event.currentTarget)) return;
              onClick?.();
            }
          : undefined
      }
      onKeyDown={
        clickable
          ? (event) => {
              if (event.target !== event.currentTarget) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      className={cx(
        "flex items-center justify-between gap-6 border-b border-line py-3.5 last:border-b-0",
        (interactive || clickable) &&
          "-mx-2 rounded-[10px] px-2 transition-colors duration-150 hover:bg-well/65",
        clickable && "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
        disabled && "cursor-not-allowed opacity-45",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {leading ? (
          <span className="shrink-0">{leading}</span>
        ) : icon ? (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-line bg-well/75 text-ink2">
            <Icon name={icon} size={15} />
          </span>
        ) : null}
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-ink">{title}</div>
          {detail ? (
            <div className="mt-0.5 text-[11.5px] leading-[1.45] text-ink3">{detail}</div>
          ) : null}
        </div>
      </div>
      {children !== undefined ? <div className="shrink-0">{children}</div> : null}
    </div>
  );
}

/// 单行文本：平时截断显示省略号，悬浮且确有溢出时循环往返滚动展示全名（边缘柔和渐隐）。
export function MarqueeText({ text, className }: { text: string; className?: string }) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState(false);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || !inner) return;
    const measure = () => {
      const next = Math.max(0, inner.getBoundingClientRect().width - box.clientWidth);
      setShift((prev) => (prev === next ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [text]);

  const scrolling = hovered && shift > 0 && !isReducedMotion();
  return (
    <span
      ref={boxRef}
      className={cx(
        "min-w-0 overflow-hidden whitespace-nowrap",
        scrolling ? "marquee-mask text-clip" : "text-ellipsis",
        className,
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span
        ref={innerRef}
        className={cx(scrolling && "inline-block")}
        style={
          scrolling
            ? ({
                "--marquee-shift": `-${shift}px`,
                animation: `marquee-scroll ${Math.min(8, 2.5 + shift / 80).toFixed(2)}s linear infinite`,
              } as CSSProperties)
            : undefined
        }
      >
        {text}
      </span>
    </span>
  );
}

/// 分组切换列表：分组（图标/名称/徽标）+ 行（名称 + 右侧元信息 + 弹簧滑动选中背景）。
export interface SwitcherRow {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  meta?: ReactNode;
  note?: ReactNode;
  actions?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export interface SwitcherGroup {
  key: string;
  icon?: ReactNode;
  name?: string;
  badge?: ReactNode;
  rows: SwitcherRow[];
}

export function SwitcherList({
  label,
  groups,
  empty,
  listClassName = "max-h-[320px] overflow-y-auto",
}: {
  label?: ReactNode;
  groups: SwitcherGroup[];
  empty?: ReactNode;
  listClassName?: string;
}) {
  const listId = useId();
  const visibleGroups = groups.filter((group) => group.rows.length > 0);
  return (
    <div className="flex min-h-0 flex-col">
      {label ? (
        <div className="px-2 pb-1.5 pt-0.5 text-[10.5px] font-medium tracking-[0.04em] text-ink3">
          {label}
        </div>
      ) : null}
      <div
        className={listClassName}
        role="listbox"
        aria-label={typeof label === "string" ? label : undefined}
      >
        {visibleGroups.length === 0 ? (
          empty ?? null
        ) : (
          visibleGroups.map((group, index) => {
            const selectedIdx = group.rows.findIndex((row) => row.selected);
            return (
              <div
                key={group.key}
                className={cx(
                  "pb-1",
                  index > 0 && "mt-1 border-t border-line/70 pt-1",
                )}
              >
                {group.icon || group.name || group.badge ? (
                  <div className="flex items-center gap-1.5 px-2 pb-1 pt-1.5 text-[10.5px] font-medium text-ink3">
                    {group.icon}
                    {group.name ? (
                      <span className="truncate">{group.name}</span>
                    ) : null}
                    {group.badge ? (
                      <span className="ml-auto shrink-0 rounded-[5px] bg-well px-1.5 py-px text-[9.5px]">
                        {group.badge}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                {group.rows.map((row, rowIndex) => (
                  <div
                    key={row.key}
                    className={cx(
                      "group/row relative flex items-center gap-2 rounded-[9px] px-2.5 py-1.5 text-[12.5px] transition-colors duration-150",
                      row.selected
                        ? "font-medium text-accent"
                        : row.disabled
                          ? "text-ink3/50"
                          : "text-ink2 hover:bg-well/75 hover:text-ink",
                    )}
                  >
                    {row.selected ? (
                      <motion.span
                        layoutId={`${listId}-selected`}
                        transition={springs.smooth}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[9px] border border-accent-line/50 bg-accent-soft"
                      />
                    ) : null}
                    <button
                      type="button"
                      role="option"
                      aria-selected={Boolean(row.selected)}
                      tabIndex={
                        rowIndex === (selectedIdx === -1 ? 0 : selectedIdx)
                          ? 0
                          : -1
                      }
                      data-switcher-row=""
                      disabled={row.disabled}
                      onClick={row.onSelect}
                      className={cx(
                        "relative z-10 flex min-w-0 flex-1 items-center gap-2 text-left outline-none",
                        row.disabled ? "cursor-not-allowed" : "cursor-pointer",
                      )}
                    >
                      {row.icon}
                      <span className="min-w-0 flex-1 truncate">{row.label}</span>
                      {row.meta}
                    </button>
                    <span className="relative z-10 flex shrink-0 items-center gap-1.5">
                      {row.note ??
                        (row.selected ? (
                          <motion.span
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={springs.bouncy}
                            className="inline-flex text-accent"
                          >
                            <Icon name="check" size={12} strokeWidth={2.2} />
                          </motion.span>
                        ) : null)}
                      {row.actions}
                    </span>
                  </div>
                ))}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
